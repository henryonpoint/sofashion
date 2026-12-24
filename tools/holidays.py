"""Holiday decorations: writes src/data/items-holiday.json, colors-holiday.json and holidays.json (which things a holiday lays over a room, and in which colors).
Run: python3 tools/holidays.py      Trees, garlands, flowers and ribbon are drawn in src/view/festive.ts. The things are in fest_winter.py and fest_year.py."""
from fest_year import *

S.save()
