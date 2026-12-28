"""The trail behind the stable. Its land is made in code (src/world/ride); this only gives it a name, a sky and a start."""
import json, os
P = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'places', 'trail.json')
json.dump({"id": "trail", "name": "Trail", "icon": "h-trail", "kind": "street", "area": [-4, -4, 4, 4], "view": {"tall": 6}, "sky": {"haze": [38, 62, 0.92], "horizon": -70}, "arrive": {"start": {"at": [0, 0]}}, "ground": [], "props": [], "taps": []}, open(P, 'w'))
