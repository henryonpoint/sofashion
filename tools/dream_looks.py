"""Rooms of the looks bleached (Barefoot beach) and loft, for a room of 5.4 by 4.8 m. Placed by the same helpers as the magazine looks (mag_looks.py), plus kids' rooms."""
import glob, json, os
from mag_looks import DATA, W, D, Room, surf, style, living, dining, bed, kitchen, bath, powder, studio


def kids(q, S):
    """Bed in the left corner, play or work under the window, shelves on the right."""
    a = S['kids']; q.add(*a['rug'], a.get('rugat', (0.3, 0.1))); q.add(*a['bed'], (0.55 - W, -D))
    for i, c, u, v, r in a['more']: q.add(i, c, (u, v), r)
    for f, i, c, u in a.get('by', []): getattr(q, f)(i, c, u)
    q.add(*a['hang'], (0.3, 0.0))
    for w in a['walls']: q.wall(*w)
    style(a['on'], q)


BEACH = {'surfaces': surf(('limewash', 0), ('bleachoak', 1), ('arches', 0), ('sheer', 0), ('arched', 0)),
 'living': dict(rug=('dune-wool-rug', 0), rugat=(0.6, 0.0), sofa=('dune-corner-sofa', 0), sofax=0.8, coffee=('dune-block-table', 0), coffeeat=(-0.1, 0.95), fire=('dune-arch-shelf', 0), firez=-0.55,
    chairs=[], more=[('dune-pouf', 2, 1.3, 1.1, 0)], by=[('back', 'dune-floor-lamp', 0, -1.35)], hang=('dune-paper-pendant', 0), hangat=(0.6, 0.0),
    walls=[('right', 'dune-niche', 0, -0.9, 1.7), ('left', 'dune-rope-art', 0, -1.75, 1.75)],
    on=[('dune-block-table', 'dune-shell-bowl', 0, -0.1), ('dune-block-table', 'dune-grasses', 0, 0, 0, 0, 1), ('dune-arch-shelf', 'dune-shell-bowl', 2, 0), ('dune-niche', 'dune-lamp', 0, 0), ('sill', 'dune-shell-bowl', 1)]),
 'dining': dict(rug=('dune-jute-rug', 0), table=('dune-round-table', 0), chair=('dune-cane-chair', 0), xs=(0,), hang=('dune-rattan-pendant', 0), side=('dune-console', 0), over=('dune-wall-mirror', 0), by=[('back', 'dune-olive-tree', 0, 2.65), ('left', 'dune-arch-shelf', 0, -1.2)], walls=[('left', 'dune-rope-art', 0, -0.1, 1.8)],
    on=[('dune-round-table', 'dune-grasses', 0), ('dune-console', 'dune-lamp', 0, 0.45), ('dune-console', 'dune-shell-bowl', 0, -0.35)]),
 'bed': dict(rug=('dune-wool-rug', 0), bed=('dune-arch-bed', 0), x=-1.18, night=('dune-nightstand', 0), lamp=('dune-lamp', 0), dresser=('dune-dresser', 0), dz=-0.4, hang=('dune-rattan-pendant', 0), more=[('dune-bench', 0, -1.18, 0.12, 0), ('dune-woven-chair', 0, 1.35, -1.75, 0)], by=[('left', 'dune-floor-lamp', 0, -0.05)],
    walls=[('right', 'dune-wall-mirror', 0, -0.4, 1.75), ('left', 'dune-sea-canvas', 0, -1.1, 1.85)], on=[('dune-dresser', 'dune-grasses', 0, 0.45), ('dune-dresser', 'dune-shell-bowl', 0, -0.4)]),
 'kitchen': dict(kit=3, island=('kit-island', 3), stool=('dune-counter-stool', 0), hang=('dune-rattan-pendant', 0), run=('cook-runner', 0), pot=0, wood=0, walls=[('left', 'dune-arch-print', 0, -0.2, 1.8)], on=[('isl', 'dune-grasses', 0, 0.4), ('isl', 'fruit-bowl', 0, -0.4)]),
 'bath': dict(lamps=('spa-sconce-globe', 0), seat=('dune-stump', 0), kit=1, rug=('spa-rug', 0), tub=('kit-tub', 0), basin=('kit-vanity', 1), bx=0.45, mirror=('dune-wall-mirror', 0), my=1.85, hang=('dune-rattan-pendant', 0), by=[('left', 'dune-basket', 0, 0.35), ('left', 'kit-towel-ladder', 1, -0.6), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'dune-arch-print', 0, 0.0, 1.85)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('spa-rug', 0), basin=('kit-vanity', 1), bx=-0.6, mirror=('dune-wall-mirror', 0), my=1.8, hang=('dune-rattan-pendant', 0), by=[('left', 'dune-basket', 0, -0.1)], walls=[('right', 'dune-arch-print', 1, 0.25, 1.8), ('left', 'dune-rope-art', 0, -0.9, 1.8)], on=[]),
 'kids': dict(rug=('nook-scallop-rug', 1), bed=('nook-house-bed', 1), more=[('nook-play-table', 1, 0.45, 0.1, 0), ('nook-tent', 1, 1.6, -1.35, 0)], by=[('back', 'nook-big-bear', 1, 0.1), ('left', 'nook-book-ledges', 1, 0.3)], hang=('nook-cloud-mobile', 1), walls=[('right', 'nook-wall-pegs', 1, 0.0, 1.7), ('left', 'dune-arch-print', 0, 0.3, 1.85)], on=[('nook-play-table', 'nook-arch-blocks', 1, 0, 0)]),
 'studio': dict(rug=('dune-wool-rug', 0), bed=('dune-arch-bed', 0), night=('dune-nightstand', 0), lamp=('dune-lamp', 0), sofa=('dune-love-sofa', 0), coffee=('dune-stump', 0), fire=('dune-console', 0), hang=('dune-rattan-pendant', 0), more=[('dune-pouf', 2, -0.35, 1.25, 0)], by=[('back', 'dune-floor-lamp', 0, 0.2), ('right', 'dune-basket', 0, -0.75)],
    walls=[('left', 'dune-wall-mirror', 0, 1.0, 1.75), ('left', 'dune-rope-art', 0, -1.0, 1.9), ('right', 'dune-sea-canvas', 0, 0.75, 1.75), ('back', 'dune-arch-print', 0, 0.25, 1.9)],
    on=[('dune-console', 'dune-grasses', 0, 0.45), ('dune-console', 'dune-shell-bowl', 0, -0.3), ('dune-stump', 'dune-shell-bowl', 1), ('sill', 'dune-shell-bowl', 0)]),
}
BEACH_ROOMS = {'bath': {'wall': ['seatile', 0], 'floor': ['slabs', 0]}, 'kitchen': {'wall': ['seatile', 0]}, 'bed': {'window': ['grand', 1]}, 'powder': {'wall': ['ripples', 1], 'floor': ['slabs', 0]}, 'kids': {'wall': ['beadboard', 1]}, 'dining': {'wall': ['beadboard', 0]}}

LOFT = {'surfaces': surf(('loftbrick', 0), ('oldboards', 0), ('steel', 0), ('none', 0), ('steel', 0)),
 'living': dict(rug=('loft-worn-rug', 0), rugat=(0.6, -0.2), sofa=('loft-leather-sofa', 0), sofax=0.75, coffee=('loft-cart-table', 0), coffeeat=(0.75, -0.25), fire=('loft-record-console', 0), firez=-0.45,
    chairs=[('loft-lounge-chair', 1, 2.1, 0.75, 3), ('loft-lounge-chair', 1, -0.75, 0.6, 1)], more=[], by=[('back', 'loft-studio-lamp', 0, 2.45), ('back', 'loft-side-table', 0, -0.85)], hang=('loft-globe-chandelier', 0), hangat=(0.7, 0.0),
    walls=[('left', 'loft-big-canvas', 0, -0.55, 1.95), ('right', 'loft-photo-pair', 0, -1.1, 1.8)],
    on=[('loft-cart-table', 'loft-coffee-tray', 0, -0.35), ('loft-cart-table', 'quiet-books', 5, 0.35), ('loft-record-console', 'loft-tall-vase', 0, 0), ('loft-side-table', 'loft-task-lamp', 0)]),
 'dining': dict(rug=('loft-worn-rug', 1), table=('loft-trestle-table', 0), chair=('loft-bentwood-chair', 0), hang=('loft-dome-pendant', 0), side=('loft-steel-shelf', 0), over=('loft-photo-pair', 0), overy=2.4, xs=(-0.7, 0, 0.7), by=[('back', 'loft-big-palm', 0, 2.65)], walls=[('left', 'loft-ink-canvas', 0, -1.0, 1.85)],
    on=[('loft-trestle-table', 'loft-tall-vase', 0), ('loft-trestle-table', 'cook-candlesticks', 3, 0.7), ('loft-trestle-table', 'quiet-books', 5, -0.7)]),
 'bed': dict(rug=('loft-hide-rug', 0), bed=('loft-low-bed', 0), x=-1.0, night=('loft-side-table', 0), lamp=('loft-task-lamp', 0), dresser=('loft-record-console', 0), hang=('loft-globe-chandelier', 0), more=[('loft-lounge-chair', 1, 1.55, 1.1, 3), ('loft-studio-lamp', 0, 1.7, -1.95, 0), ('loft-ottoman', 0, -1.35, 0.25, 0), ('loft-ottoman', 0, -0.65, 0.25, 0)],
    walls=[('left', 'loft-ink-canvas', 0, -0.9, 1.85), ('back', 'loft-photo-pair', 0, -1.0, 2.0)], on=[('loft-record-console', 'loft-tall-vase', 0, 0)]),
 'kitchen': dict(kit=9, island=('kit-island', 9), stool=('loft-counter-stool', 0), hang=('loft-dome-pendant', 0), run=('cook-runner', 6), pot=3, wood=3, walls=[('left', 'loft-photo-pair', 0, -0.15, 1.9)], on=[('isl', 'loft-tall-vase', 0, 0.4), ('isl', 'fruit-bowl', 0, -0.45)]),
 'bath': dict(lamps=('spa-sconce-globe', 4), seat=('loft-side-table', 0), kit=4, rug=('spa-rug', 0), tub=('kit-tub', 4), basin=('kit-vanity', 4), bx=0.45, mirror=('loft-mirror', 0), my=1.9, hang=('loft-dome-pendant', 0), by=[('left', 'loft-big-palm', 0, 0.3), ('left', 'kit-towel-ladder', 4, -0.75), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'loft-ink-canvas', 0, 0.0, 1.95)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('loft-hide-rug', 0), rr=0, basin=('kit-vanity', 4), bx=-0.6, mirror=('loft-mirror', 0), my=1.9, hang=('loft-dome-pendant', 0), by=[('left', 'loft-side-table', 0, -0.1)], walls=[('right', 'loft-ink-canvas', 2, 0.25, 1.9), ('left', 'loft-photo-pair', 1, -0.9, 1.85)], on=[('loft-side-table', 'loft-tall-vase', 0)]),
 'kids': dict(rug=('loft-worn-rug', 3), rugat=(0.5, 0.2), bed=('nook-day-bed', 4), more=[('loft-lounge-chair', 0, -0.4, 0.95, 1)], by=[('back', 'loft-side-table', 0, -1.2), ('back', 'loft-desk', 0, 0.55), ('right', 'loft-steel-shelf', 0, -0.95), ('left', 'nook-toy-bench', 4, 0.35)], hang=('loft-dome-pendant', 0), walls=[('left', 'loft-photo-pair', 0, 0.35, 1.8), ('left', 'nook-wall-pegs', 4, -1.4, 1.75)], on=[('loft-side-table', 'loft-task-lamp', 0), ('loft-desk', 'loft-task-lamp', 0, -0.5), ('loft-desk', 'quiet-books', 5, 0.4)]),
 'studio': dict(rug=('loft-worn-rug', 0), bed=('loft-low-bed', 0), night=('loft-side-table', 0), lamp=('loft-task-lamp', 0), sofa=('loft-leather-sofa', 0), coffee=('loft-cart-table', 0), fire=('loft-record-console', 0), hang=('loft-globe-chandelier', 0), more=[], by=[('back', 'loft-studio-lamp', 0, 0.35)],
    walls=[('left', 'loft-ink-canvas', 0, -1.1, 1.85), ('left', 'loft-photo-pair', 0, 1.0, 1.9), ('right', 'loft-big-canvas', 0, 0.65, 1.95), ('right', 'loft-mirror', 0, -1.1, 1.75)],
    on=[('loft-cart-table', 'loft-coffee-tray', 0, -0.35), ('loft-cart-table', 'quiet-books', 5, 0.3), ('loft-record-console', 'loft-tall-vase', 0), ('sill', 'loft-coffee-tray', 1), ('sill', 'quiet-books', 5, 0.5), ('sill', 'dune-shell-bowl', 6, -0.5)]),
}
LOFT_ROOMS = {'bath': {'wall': ['seatile', 0], 'floor': ['slabs', 2]}, 'bed': {'wall': ['limewash', 0], 'curtain': ['sheer', 6]}, 'powder': {'wall': ['limewash', 6], 'floor': ['slabs', 2]}, 'kids': {'wall': ['limewash', 5]}}
ALL = {'bleached': (BEACH, BEACH_ROOMS), 'loft': (LOFT, LOFT_ROOMS)}
MAKE = {'studio': studio, 'living': living, 'dining': dining, 'kitchen': kitchen, 'bed': bed, 'bath': bath, 'powder': powder, 'kids': kids}


def write():
    defs = {i['id']: i for f in glob.glob(os.path.join(DATA, 'items*.json')) for i in json.load(open(f))}
    for st, (S, sf) in ALL.items():
        rooms = []
        for k, make in MAKE.items():
            q = Room(defs); q.names['sill'] = 'sill'; make(q, S); bad = [t['i'] for t in q.t if defs[t['i']].get('price')]
            if bad: print(st, k, 'needs coins:', bad)
            s = f'"surfaces": {json.dumps(sf[k])}, ' if k in sf else ''; rooms.append(f' "{k}": {{{s}"things": [\n' + ',\n'.join('  ' + json.dumps(t) for t in q.t) + '\n ]}')
        with open(os.path.join(DATA, 'looks', f'{st}.json'), 'w') as o: o.write('{"style": ' + json.dumps(st) + ',\n"surfaces": ' + json.dumps(S['surfaces']) + ',\n"things": [],\n"rooms": {\n' + ',\n'.join(rooms) + '\n}}\n')


if __name__ == '__main__': write()
