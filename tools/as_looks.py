"""Rooms of the looks skyline (Harbor lights) and engawa (Garden house), for a room of 5.4 by 4.8 m, and one look for outdoors. Placed by the helpers of the magazine looks (mag_looks.py, dream_looks.py).
Run: python3 tools/as_looks.py, then python3 tools/closet_looks.py."""
import glob, json, os
from mag_looks import DATA, surf
import dream_looks

SKY = {'surfaces': surf(('slatwall', 0), ('hinoki', 0), ('skyglass', 0), ('sheer', 0), ('moondoor', 0)),
 'living': dict(rug=('ae-cloud-rug', 0), rugat=(0.75, -0.2), sofa=('ae-crescent-sofa', 0), sofax=0.8, coffee=('ae-pebble-table', 0), coffeeat=(0.8, -0.35), fire=('ae-slat-media', 0), firez=-0.45,
    chairs=[('ae-rattan-bowl-chair', 0, 2.05, 0.75, 3)], more=[('ae-garden-stool', 0, -0.55, 0.6, 0)], by=[('back', 'ae-halo-lamp', 0, -1.45), ('right', 'ae-cafe-table', 0, -0.35), ('right', 'ae-garden-stool', 1, 0.15)], hang=('ae-paper-moons', 0), hangat=(0.8, -0.2),
    walls=[('left', 'ae-moon-mirror', 0, -0.45, 1.95), ('right', 'ae-ink-scroll', 1, -0.5, 1.75)],
    on=[('ae-pebble-table', 'ae-tea-tray', 0, -0.3), ('ae-pebble-table', 'ae-ikebana', 0, 0.35), ('ae-cafe-table', 'ae-orchid', 1)]),
 'dining': dict(rug=('ae-cloud-rug', 0), table=('ae-turning-table', 0), chair=('ae-round-back-chair', 2), xs=(0,), hang=('ae-basket-pendant', 0), side=('ae-scroll-console', 2), over=('ae-moon-mirror', 0), by=[('back', 'ae-bamboo', 0, 1.9), ('left', 'ae-lacquer-cabinet', 0, -1.2)], walls=[('left', 'ae-neon-cafe', 0, 0.05, 1.8)],
    on=[('ae-turning-table', 'ae-dumplings', 0, 0), ('ae-scroll-console', 'ae-celadon-lamp', 1, 0.45), ('ae-scroll-console', 'ae-orchid', 1, -0.3), ('ae-lacquer-cabinet', 'ae-moon-jar', 0, 0)]),
 'bed': dict(rug=('ae-cloud-rug', 2), bed=('ae-moonrise-bed', 0), x=-0.97, night=('ae-bedside', 2), lamp=('ae-celadon-lamp', 1), dresser=('ae-scroll-console', 2), dz=-0.3, hang=('ae-paper-moons', 0), more=[('ae-rattan-bowl-chair', 0, 1.45, 0.9, 3), ('ae-garden-stool', 1, -1.25, 0.2, 0), ('ae-garden-stool', 1, -0.65, 0.2, 0)], by=[('back', 'ae-halo-lamp', 0, 2.2), ('left', 'ae-cafe-table', 0, 0.3)],
    walls=[('right', 'ae-moon-mirror', 0, -0.3, 1.8), ('left', 'ae-ink-scroll', 1, -0.6, 1.75)], on=[('ae-scroll-console', 'ae-orchid', 1, 0.4), ('ae-scroll-console', 'ae-celadon-vases', 1, -0.35)]),
 'kitchen': dict(kit=3, island=('kit-island', 3), stool=('ae-counter-stool', 0), hang=('ae-basket-pendant', 0), run=('cook-runner', 0), pot=0, wood=0, walls=[('left', 'ae-neon-cafe', 0, -0.15, 1.85)], on=[('isl', 'ae-bingsu', 0, -0.5), ('isl', 'ae-orchid', 1, 0.45)]),
 'bath': dict(lamps=('spa-sconce-globe', 0), seat=('ae-garden-stool', 0), kit=1, rug=('spa-rug', 0), tub=('ae-stone-tub', 0), basin=('kit-vanity', 1), bx=0.48, mirror=('ae-moon-mirror', 0), my=1.8, lampat='right', hang=('ae-paper-moons', 0), by=[('left', 'kit-towel-ladder', 1, -0.3), ('right', 'spa-bench', 0, 1.0)], more=[('ae-cafe-chair', 0, -1.9, 0.6, 1)], walls=[('right', 'ae-ink-scroll', 1, 0.0, 1.8)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('spa-rug', 0), basin=('kit-vanity', 1), bx=-0.6, mirror=('ae-moon-mirror', 0), my=1.8, hang=('ae-basket-pendant', 0), by=[('left', 'ae-garden-stool', 0, -0.1), ('left', 'ae-cafe-table', 0, 0.8)], walls=[('right', 'ae-ink-scroll', 1, 0.25, 1.75), ('left', 'ae-paper-fans', 2, -0.6, 1.8)], on=[('ae-cafe-table', 'ae-orchid', 1)]),
 'kids': dict(rug=('ae-cloud-rug', 2), rugat=(0.7, 0.2), bed=('nook-day-bed', 0), more=[('ae-cafe-chair', 1, 0.0, -0.4, 1), ('ae-cafe-table', 1, 0.8, -0.4, 0)], by=[('back', 'nook-big-bear', 1, 1.9), ('back', 'nook-toy-bench', 0, 0.3), ('right', 'nook-book-ledges', 0, -0.4)], hang=('ae-paper-moons', 2), walls=[('left', 'ae-neon-cafe', 0, 0.6, 1.8), ('right', 'nook-wall-pegs', 0, -1.6, 1.75)], on=[('ae-cafe-table', 'ae-bingsu', 1)]),
 'studio': dict(rug=('ae-cloud-rug', 0), bed=('ae-moonrise-bed', 0), night=('ae-bedside', 2), lamp=('ae-celadon-lamp', 1), sofa=('ae-slat-sofa', 0), coffee=('ae-pebble-table', 0), fire=('ae-scroll-console', 2), hang=('ae-paper-moons', 0), more=[('ae-garden-stool', 0, -0.6, 1.5, 0)], by=[('back', 'ae-halo-lamp', 0, 0.55), ('right', 'ae-garden-stool', 1, -0.75)],
    walls=[('left', 'ae-moon-mirror', 0, 1.0, 1.75), ('left', 'ae-paper-fans', 0, -0.9, 1.9), ('right', 'ae-ink-scroll', 1, 0.75, 1.8), ('back', 'ae-neon-cafe', 0, -1.1, 2.1)],
    on=[('ae-pebble-table', 'ae-tea-tray', 0, -0.3), ('ae-pebble-table', 'ae-ikebana', 0, 0.35), ('ae-scroll-console', 'ae-orchid', 1, 0.45), ('ae-scroll-console', 'ae-moon-jar', 0, -0.4), ('sill', 'ae-moss-bowl', 0)]),
}
SKY_ROOMS = {'bath': {'wall': ['wavetile', 0], 'floor': ['nonyatile', 0]}, 'kitchen': {'wall': ['wavetile', 0]}, 'bed': {'wall': ['cloudsilk', 0]}, 'powder': {'wall': ['cloudsilk', 1], 'floor': ['nonyatile', 0]}, 'kids': {'wall': ['cloudsilk', 2]}, 'dining': {'wall': ['cloudsilk', 0]}}

GARDEN = {'surfaces': surf(('ricepaper', 0), ('tatamimat', 0), ('shoji', 0), ('none', 0), ('paperdoor', 1)),
 'living': dict(rug=('ae-cloud-rug', 1), rugat=(0.75, -0.3), sofa=('ae-slat-sofa', 1), sofax=0.85, coffee=('ae-round-low-table', 1), coffeeat=(0.85, -0.65), fire=('ae-step-chest', 1), firez=-0.5,
    chairs=[('ae-floor-cushion', 0, 1.85, -0.65, 3), ('ae-floor-cushion', 0, -0.05, -0.65, 1), ('ae-floor-cushion', 1, 0.85, 0.3, 2)], by=[('back', 'ae-andon-lamp', 0, -0.75)], hang=('ae-basket-pendant', 0), hangat=(0.85, -0.6),
    walls=[('left', 'ae-paper-fans', 1, -0.5, 1.95), ('right', 'ae-ink-scroll', 0, -0.6, 1.75)],
    on=[('ae-round-low-table', 'ae-tea-tray', 0, 0), ('ae-step-chest', 'ae-bonsai', 0, 0, 0, 0, 0)]),
 'dining': dict(rug=('ae-tatami-mats', 0), table=('ae-round-low-table', 1), chair=('ae-floor-cushion', 0), xs=(0,), hang=('ae-basket-pendant', 0), side=('ae-herb-chest', 1), over=('ae-ink-scroll', 0), by=[('back', 'ae-maple', 0, 1.95), ('left', 'ae-alcove', 0, -1.2)], walls=[('left', 'ae-tea-curtain', 0, 0.3, 1.95)],
    on=[('ae-round-low-table', 'ae-tea-tray', 0, -0.2), ('ae-round-low-table', 'ae-dumplings', 0, 0.28), ('ae-herb-chest', 'ae-celadon-vases', 0, 0.3), ('ae-herb-chest', 'ae-moss-bowl', 0, -0.3)]),
 'bed': dict(rug=('ae-tatami-mats', 0), bed=('ae-futon-bed', 0), x=-1.1, night=('ae-bedside', 2), lamp=('ae-celadon-lamp', 0), dresser=('ae-herb-chest', 1), dz=-0.35, hang=('ae-basket-pendant', 0), more=[('ae-lattice-screen', 2, 1.5, -2.05, 0), ('ae-floor-cushion', 0, 1.3, 0.9, 2)], by=[('left', 'ae-andon-lamp', 0, -0.1)],
    walls=[('right', 'ae-moon-mirror', 1, -0.35, 1.7), ('left', 'ae-paper-fans', 1, -0.95, 1.8), ('left', 'ae-lantern-sconce', 0, 0.2, 1.75)], on=[('ae-herb-chest', 'ae-ikebana', 0, 0.25), ('ae-herb-chest', 'ae-moon-jar', 0, -0.35)]),
 'kitchen': dict(kit=1, island=('kit-island', 1), stool=('ae-counter-stool', 3), hang=('ae-basket-pendant', 0), run=('cook-runner', 0), pot=0, wood=0, walls=[('left', 'ae-tea-curtain', 0, -0.1, 1.9)], on=[('isl', 'ae-tea-tray', 0, -0.45), ('isl', 'ae-dumplings', 0, 0.45)]),
 'bath': dict(lamps=('ae-lantern-sconce', 0), seat=('ae-garden-stool', 0), kit=1, rug=('spa-rug', 2), tub=('ae-cypress-bath', 3), basin=('kit-vanity', 1), bx=0.48, mirror=('ae-moon-mirror', 1), my=1.8, lampat='right', hang=('ae-paper-moons', 2), by=[('left', 'ae-bamboo', 2, 0.3), ('left', 'kit-towel-ladder', 1, -0.75), ('right', 'spa-bench', 0, 1.0)], walls=[('right', 'ae-tea-curtain', 2, -0.05, 2.0)], on=[('spa-bench', 'spa-towels', 0, 0.1)]),
 'powder': dict(rug=('spa-rug', 2), basin=('kit-vanity', 1), bx=-0.6, mirror=('ae-moon-mirror', 1), my=1.8, hang=('ae-paper-moons', 2), by=[('left', 'ae-andon-lamp', 0, -0.1), ('left', 'ae-tray-table', 2, 0.7)], walls=[('right', 'ae-ink-scroll', 0, 0.25, 1.75), ('left', 'ae-paper-fans', 1, -0.6, 1.8)], on=[('ae-tray-table', 'ae-ikebana', 0)]),
 'kids': dict(rug=('ae-tatami-mats', 0), rugat=(0.7, 0.2), bed=('nook-day-bed', 0), more=[('ae-round-low-table', 0, 0.7, 0.0, 0), ('ae-floor-cushion', 1, 0.7, 0.95, 2), ('ae-floor-cushion', 0, 1.7, 0.0, 3)], by=[('back', 'nook-big-bear', 1, 1.95), ('back', 'ae-step-chest', 0, 0.35), ('left', 'nook-toy-bench', 0, 0.4)], hang=('ae-paper-moons', 2), walls=[('right', 'nook-wall-pegs', 0, -0.6, 1.7), ('left', 'ae-paper-fans', 2, 0.4, 1.9)], on=[('ae-round-low-table', 'ae-dumplings', 0, 0)]),
 'studio': dict(rug=('ae-cloud-rug', 1), bed=('ae-futon-bed', 0), night=('ae-bedside', 2), lamp=('ae-celadon-lamp', 0), sofa=('ae-slat-sofa', 1), coffee=('ae-round-low-table', 1), fire=('ae-herb-chest', 1), hang=('ae-basket-pendant', 0), more=[('ae-floor-cushion', 0, -0.2, 0.75, 1)], by=[('back', 'ae-andon-lamp', 0, 0.35)],
    walls=[('left', 'ae-moon-mirror', 1, 1.0, 1.75), ('left', 'ae-paper-fans', 1, -0.9, 1.8), ('right', 'ae-ink-scroll', 0, 0.75, 1.8), ('left', 'ae-lantern-sconce', 0, 0.2, 1.75)],
    on=[('ae-round-low-table', 'ae-tea-tray', 0, 0), ('ae-herb-chest', 'ae-bonsai', 0, 0.25), ('ae-herb-chest', 'ae-celadon-vases', 0, -0.35), ('sill', 'ae-moss-bowl', 0)]),
}
GARDEN_ROOMS = {'bath': {'wall': ['slatwall', 4], 'floor': ['slabs', 2]}, 'kitchen': {'wall': ['slatwall', 4], 'floor': ['hinoki', 0]}, 'living': {'floor': ['hinoki', 0]}, 'studio': {'floor': ['hinoki', 0]}, 'bed': {'wall': ['inkhills', 0]}, 'powder': {'wall': ['inkhills', 0], 'floor': ['slabs', 2]}, 'kids': {'floor': ['hinoki', 0]}}

YARD = {'style': 'engawa', 'name': 'Moss garden', 'pic': 'ae-maple', 'surfaces': {'wall': ['paint', 0], 'floor': ['mossstones', 0], 'window': ['grid', 0], 'curtain': ['none', 0], 'door': ['panel', 0], 'mood': ['clear', 0]}, 'things': [
    {'i': 'ae-courtyard-deck', 'c': 1, 'at': [-0.9, -1.7]}, {'i': 'ae-tea-tray', 'c': 0, 'on': 0}, {'i': 'ae-maple', 'c': 0, 'at': [1.0, -2.0]}, {'i': 'ae-water-basin', 'c': 0, 'at': [2.1, -1.0], 'r': 3}, {'i': 'ae-stone-lantern', 'c': 0, 'at': [-2.3, -0.4]},
    {'i': 'ae-dry-garden', 'c': 0, 'at': [0.1, 0.1]}, {'i': 'ae-lily-bowl', 'c': 0, 'at': [-2.2, 1.0]}, {'i': 'ae-bamboo', 'c': 2, 'at': [2.35, 0.9], 'r': 3}, {'i': 'ae-paper-moons', 'c': 0, 'at': [-0.9, -1.5]}]}

if __name__ == '__main__':
    dream_looks.ALL = {'skyline': (SKY, SKY_ROOMS), 'engawa': (GARDEN, GARDEN_ROOMS)}; dream_looks.write()
    f = os.path.join(DATA, 'looks-outdoor.json'); t = open(f).read(); old = json.loads(t)
    if not any(l['style'] == 'engawa' for l in old):
        with open(f, 'w') as o: o.write(t.rstrip()[:-1].rstrip() + ',\n' + json.dumps(YARD) + '\n]\n')
