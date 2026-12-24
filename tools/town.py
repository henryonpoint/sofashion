"""Writes the outdoor places: src/data/places/street.json, park.json, beach.json, avenue.json, country.json, neighborhood.json, the avenue's rooms (town_shops.py) and src/data/items-street.json.
Run: python3 tools/town.py   (then look at the result with tools/shot.cjs)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from townkit import rnd
import town_items

ROOT = os.path.join(os.path.dirname(__file__), "..", "src", "data")
with open(os.path.join(ROOT, "items-street.json"), "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(rnd(i), separators=(",", ":"), ensure_ascii=False) for i in town_items.ITEMS) + "\n]\n")
for name in ("street", "park", "beach", "avenue", "country", "neighborhood"):
    if os.path.exists(os.path.join(os.path.dirname(__file__), f"town_{name}.py")):
        __import__(f"town_{name}").write(os.path.join(ROOT, "places", f"{name}.json"))
import town_shops
town_shops.write(os.path.join(ROOT, "places"))
import town_work
town_work.write(lambda name: os.path.join(ROOT, "places", f"{name}.json"))
