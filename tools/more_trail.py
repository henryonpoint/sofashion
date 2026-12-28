"""The rides: the trail behind the stable, the long beach and the French valley. Their land is made in code (src/world/ride); this only gives them a name, a sky and a start."""
import json, os
for id, name, icon in (("trail", "Trail", "h-trail"), ("beachride", "Beach ride", "h-beach"), ("fr-ride", "Lavender ride", "f-lavender")):
    P = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'places', id + '.json')
    json.dump({"id": id, "name": name, "icon": icon, "kind": "street", "area": [-4, -4, 4, 4], "view": {"tall": 6}, "sky": {"haze": [38, 62, 0.92], "horizon": -70}, "arrive": {"start": {"at": [0, 0]}}, "ground": [], "props": [], "taps": []}, open(P, 'w'))
