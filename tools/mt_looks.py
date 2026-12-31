"""Rooms of the looks alpine (Mountain chic) and lodge (Cozy cabin), for a room of 5.4 by 4.8 m, and one look for outdoors. Placed by the helpers of the magazine looks.
Run: python3 tools/mt_looks.py, then python3 tools/closet_looks.py."""
import json, os
from mag_looks import DATA, surf
import dream_looks

CHIC = {'surfaces': surf(('pinewood', 0), ('wideplank', 5), ('timber', 2), ('none', 0), ('lodgedoor', 4)),
 'living': dict(rug=('mh-check-rug', 1), rugat=(0.75, -0.2), sofa=('mh-lodge-sofa', 0), sofax=0.8, coffee=('mh-stone-table', 1), coffeeat=(0.8, -0.35), fire=('mh-stone-fireplace', 1), firez=-0.45,
    chairs=[('mh-wool-chair', 0, 2.05, 0.75, 3)], more=[('mh-sheep-stool', 0, -0.55, 0.65, 0)], by=[('back', 'mh-birch-lamp', 2, -1.2), ('right', 'mh-beam-console', 1, -0.55), ('left', 'mh-wool-basket', 3, 0.85)], hang=('mh-iron-chandelier', 1), hangat=(0.8, -0.2),
    walls=[('left', 'mh-peaks-painting', 2, -0.45, 2.05), ('right', 'mh-aspen-poster', 1, -0.55, 1.75)],
    on=[('mh-stone-table', 'mh-cocoa-tray', 1, 0), ('mh-beam-console', 'mh-log-lamp', 2, -0.4), ('mh-beam-console', 'mh-pine-jug', 1, 0.35)]),
 'dining': dict(rug=('mh-stripe-rug', 1), table=('mh-slab-table', 1), chair=('cook-chair', 0), xs=(-0.55, 0.55), hang=('mh-iron-chandelier', 1), side=('mh-beam-console', 1), over=('mh-aspen-poster', 1), by=[('back', 'mh-potted-fir', 1, 2.0)], walls=[('left', 'mh-timber-mirror', 1, 0.1, 1.75)],
    on=[('mh-slab-table', 'mh-cocoa-tray', 1, -0.3), ('mh-slab-table', 'mh-pine-jug', 1, 0.45), ('mh-beam-console', 'mh-log-lamp', 2, 0.4)]),
 'bed': dict(rug=('mh-curly-rug', 0), bed=('mh-timber-bed', 1), x=-0.95, night=('mh-log-nightstand', 1), lamp=('mh-log-lamp', 2), dresser=('mh-beam-console', 1), dz=-0.3, hang=('mh-iron-chandelier', 1), more=[('mh-wool-chair', 0, 1.45, 0.9, 3), ('mh-sheep-stool', 0, -1.3, 0.3, 0)], by=[('back', 'mh-birch-lamp', 2, 2.2)],
    walls=[('right', 'mh-timber-mirror', 1, -0.3, 1.8), ('left', 'mh-aspen-poster', 1, -0.5, 1.75)], on=[('mh-beam-console', 'mh-pine-jug', 1, 0.45), ('mh-beam-console', 'quiet-books', 5, -0.35)]),
 'kitchen': dict(kit=0, island=('kit-island', 0), stool=('cook-stool-saddle', 0), hang=('mh-lantern-pendant', 1), run=('cook-runner', 0), pot=0, wood=0, walls=[('left', 'mh-map-poster', 2, -0.15, 1.75)], on=[('isl', 'mh-cocoa-tray', 1, -0.45), ('isl', 'mh-pine-jug', 1, 0.45)]),
 'bath': dict(lamps=('spa-sconce-globe', 0), seat=('mh-stump-stool', 1), kit=1, rug=('spa-rug', 0), tub=('quiet-tub', 0), basin=('kit-vanity', 1), bx=0.48, mirror=('mh-timber-mirror', 1), my=1.75, lampat='right', hang=('mh-lantern-pendant', 1), by=[('left', 'kit-towel-ladder', 1, -0.3), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'mh-aspen-poster', 1, 0.0, 1.8)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('spa-rug', 0), basin=('kit-vanity', 1), bx=-0.6, mirror=('mh-timber-mirror', 1), my=1.75, hang=('mh-lantern-pendant', 1), by=[('left', 'mh-stump-stool', 1, -0.1), ('left', 'mh-log-nightstand', 1, 0.8)], walls=[('right', 'mh-aspen-poster', 1, 0.25, 1.75), ('left', 'mh-snowshoes', 1, -0.6, 1.8)], on=[('mh-log-nightstand', 'mh-pine-jug', 1)]),
 'kids': dict(rug=('mh-check-rug', 1), rugat=(0.7, 0.2), bed=('nook-day-bed', 0), more=[('mh-stump-stool', 1, 0.0, 0.0, 1), ('mh-log-nightstand', 1, 0.8, 0.0, 0), ('mh-sheep-stool', 0, 1.6, 0.0, 3)], by=[('back', 'nook-big-bear', 1, 1.9), ('back', 'nook-toy-bench', 0, 0.3), ('right', 'nook-book-ledges', 0, -0.4)], hang=('mh-lantern-pendant', 1), walls=[('left', 'mh-peaks-painting', 2, 0.6, 1.8), ('right', 'nook-wall-pegs', 0, -1.6, 1.75)], on=[('mh-log-nightstand', 'mh-cocoa-tray', 1)]),
 'studio': dict(rug=('mh-check-rug', 1), bed=('mh-log-bed', 1), night=('mh-log-nightstand', 1), lamp=('mh-log-lamp', 2), sofa=('mh-lodge-sofa', 0), coffee=('mh-stone-table', 1), fire=('mh-stone-fireplace', 1), hang=('mh-iron-chandelier', 1), more=[('mh-sheep-stool', 0, -0.7, 1.5, 0), ('mh-stump-stool', 1, -0.7, 0.8, 1)], by=[('back', 'mh-birch-lamp', 2, 0.55), ('left', 'mh-wool-basket', 3, 2.08)],
    walls=[('left', 'mh-timber-mirror', 1, 1.0, 1.75), ('left', 'mh-aspen-poster', 1, -0.9, 1.9), ('right', 'mh-peaks-painting', 2, 0.75, 1.9), ('right', 'mh-map-poster', 2, -0.75, 1.9), ('back', 'mh-snowshoes', 1, -1.1, 2.1)],
    on=[('mh-stone-table', 'mh-cocoa-tray', 1, 0)]),
}
CHIC_ROOMS = {'bath': {'floor': ['flagstone', 4]}, 'kitchen': {'wall': ['riverstone', 4]}, 'bed': {'wall': ['logwall', 5]}, 'powder': {'wall': ['riverstone', 4], 'floor': ['flagstone', 4]}, 'kids': {'wall': ['pinewood', 1]}, 'living': {'wall': ['logwall', 5]}, 'dining': {'wall': ['woolplaid', 2]}}

CABIN = {'surfaces': surf(('logwall', 0), ('wideplank', 0), ('timber', 0), ('none', 0), ('lodgedoor', 0)),
 'living': dict(rug=('mh-stripe-rug', 0), rugat=(0.75, -0.2), sofa=('mh-lodge-sofa', 1), sofax=0.8, coffee=('mh-boulder-table', 1), coffeeat=(0.8, -0.35), fire=('mh-stone-fireplace', 0), firez=-0.45,
    chairs=[('mh-leather-chair', 0, 2.1, 0.75, 3)], more=[('mh-stump-stool', 0, -0.5, 0.65, 0)], by=[('back', 'mh-birch-lamp', 1, -1.2), ('right', 'mh-firewood', 0, -0.35), ('left', 'mh-wool-basket', 1, 0.85), ('right', 'mh-log-nightstand', 0, 0.35)], hang=('mh-iron-chandelier', 0), hangat=(0.8, -0.2),
    walls=[('left', 'mh-snowshoes', 0, -0.45, 2.1), ('right', 'mh-peaks-painting', 0, 0.6, 1.75)],
    on=[('mh-boulder-table', 'mh-cocoa-tray', 0, 0), ('mh-log-nightstand', 'mh-log-lamp', 1)]),
 'dining': dict(rug=('mh-check-rug', 0), table=('mh-slab-table', 0), chair=('th-ladder-chair', 0), xs=(-0.55, 0.55), hang=('mh-iron-chandelier', 0), side=('mh-beam-console', 0), over=('mh-peaks-painting', 0), by=[('back', 'mh-potted-fir', 0, 2.0)], walls=[('left', 'mh-old-skis', 0, 0.1, 1.75)],
    on=[('mh-slab-table', 'mh-cocoa-tray', 0, -0.35), ('mh-slab-table', 'farm-bread', 0, 0.35), ('mh-beam-console', 'mh-log-lamp', 1, 0.45), ('mh-beam-console', 'mh-pine-jug', 0, -0.35)]),
 'bed': dict(rug=('mh-stripe-rug', 0), bed=('mh-log-bed', 0), x=-0.97, night=('mh-log-nightstand', 0), lamp=('mh-log-lamp', 1), dresser=('mh-beam-console', 0), dz=-0.3, hang=('mh-lantern-pendant', 0), more=[('mh-rocking-chair', 0, 1.45, 0.9, 3), ('mh-boot-bench', 0, -0.95, 0.35, 0)], by=[('back', 'mh-potted-fir', 0, 1.95)],
    walls=[('right', 'mh-timber-mirror', 0, -0.3, 1.8), ('left', 'mh-old-skis', 0, -0.6, 1.8)], on=[('mh-beam-console', 'mh-pine-jug', 0, 0.45), ('mh-beam-console', 'th-book-stack', 0, -0.35)]),
 'kitchen': dict(kit=7, island=('kit-island', 7), stool=('cook-stool-saddle', 0), hang=('mh-lantern-pendant', 0), run=('cook-runner-check', 0), pot=0, wood=0, walls=[('left', 'mh-map-poster', 0, -0.15, 1.75)], on=[('isl', 'mh-cocoa-tray', 0, -0.45), ('isl', 'farm-bread', 0, 0.4)]),
 'bath': dict(lamps=('spa-sconce', 0), seat=('mh-stump-stool', 0), kit=1, rug=('spa-rug', 2), tub=('spa-cedar-tub', 0), basin=('kit-vanity', 1), bx=0.48, mirror=('mh-timber-mirror', 0), my=1.75, lampat='right', hang=('mh-lantern-pendant', 0), by=[('left', 'kit-towel-ladder', 1, -0.3), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'mh-snowshoes', 0, 0.0, 1.8)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('spa-rug', 2), basin=('kit-vanity', 1), bx=-0.6, mirror=('mh-timber-mirror', 0), my=1.75, hang=('mh-lantern-pendant', 0), by=[('left', 'mh-stump-stool', 0, -0.1), ('left', 'mh-log-nightstand', 0, 0.8)], walls=[('right', 'mh-peaks-painting', 0, 0.25, 1.75), ('left', 'mh-snowshoes', 0, -0.6, 1.8)], on=[('mh-log-nightstand', 'mh-pine-jug', 0)]),
 'kids': dict(rug=('mh-stripe-rug', 0), rugat=(0.7, 0.2), bed=('nook-day-bed', 1), more=[('mh-stump-stool', 0, 0.0, 0.0, 1), ('mh-log-nightstand', 0, 0.8, 0.0, 0), ('mh-sheep-stool', 1, 1.6, 0.0, 3)], by=[('back', 'nook-big-bear', 0, 1.9), ('back', 'nook-toy-bench', 1, 0.3), ('right', 'nook-book-ledges', 1, -0.4)], hang=('mh-lantern-pendant', 0), walls=[('left', 'mh-old-skis', 0, 0.6, 1.8), ('right', 'nook-wall-pegs', 1, -1.6, 1.75)], on=[('mh-log-nightstand', 'mh-cocoa-tray', 0)]),
 'studio': dict(rug=('mh-stripe-rug', 0), bed=('mh-log-bed', 0), night=('mh-log-nightstand', 0), lamp=('mh-log-lamp', 1), sofa=('mh-lodge-sofa', 1), coffee=('mh-boulder-table', 1), fire=('mh-stone-fireplace', 0), hang=('mh-iron-chandelier', 0), more=[('mh-stump-stool', 0, -0.7, 1.5, 0), ('mh-sheep-stool', 1, -0.7, 0.8, 1)], by=[('back', 'mh-birch-lamp', 1, 0.55), ('left', 'mh-wool-basket', 1, 2.08)],
    walls=[('left', 'mh-timber-mirror', 0, 1.0, 1.75), ('left', 'mh-old-skis', 0, -0.9, 1.9), ('right', 'mh-peaks-painting', 0, 0.75, 1.9), ('right', 'mh-map-poster', 0, -0.75, 1.9), ('back', 'mh-snowshoes', 0, -1.1, 2.1)],
    on=[('mh-boulder-table', 'mh-cocoa-tray', 0, 0)]),
}
CABIN_ROOMS = {'bath': {'floor': ['flagstone', 1]}, 'kitchen': {'wall': ['riverstone', 1]}, 'bed': {'wall': ['woolplaid', 0]}, 'powder': {'wall': ['pinewood', 0], 'floor': ['flagstone', 1]}, 'kids': {'wall': ['woolplaid', 0]}, 'dining': {'wall': ['woolplaid', 1]}}

DECK = {'style': 'lodge', 'name': 'Fire and snow', 'pic': 'mh-tub', 'surfaces': {'wall': ['paint', 0], 'floor': ['wideplank', 3], 'window': ['grid', 0], 'curtain': ['none', 0], 'door': ['panel', 0], 'mood': ['clear', 0]}, 'things': [
    {'i': 'mh-hot-tub', 'c': 0, 'at': [-1.35, -0.95]}, {'i': 'mh-fire-pit', 'c': 0, 'at': [1.35, -0.6]}, {'i': 'mh-porch-chair', 'c': 0, 'at': [1.35, -1.85]}, {'i': 'mh-porch-chair', 'c': 0, 'at': [2.2, 0.5], 'r': 3}, {'i': 'mh-potted-fir', 'c': 0, 'at': [0.25, -1.85]}, {'i': 'mh-potted-fir', 'c': 1, 'at': [2.3, -1.9]}, {'i': 'mh-stump-stool', 'c': 0, 'at': [0.4, 0.5]}, {'i': 'mh-wool-basket', 'c': 0, 'at': [-2.4, 0.9]}]}

if __name__ == '__main__':
    dream_looks.ALL = {'alpine': (CHIC, CHIC_ROOMS), 'lodge': (CABIN, CABIN_ROOMS)}; dream_looks.write()
    f = os.path.join(DATA, 'looks-outdoor.json'); t = open(f).read(); old = json.loads(t)
    if not any(l['style'] == 'lodge' for l in old):
        with open(f, 'w') as o: o.write(t.rstrip()[:-1].rstrip() + ',\n' + json.dumps(DECK) + '\n]\n')
