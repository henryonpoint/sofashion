"""Writes the dream collection, made for the beach house, the New York loft and the family house: items-dream.json, colors-dream.json, surfaces-dream.json and the looks bleached and loft.
Run: python3 tools/dream.py. Furniture is in tools/dream_beach.py, dream_loft.py and dream_kids.py, building blocks in dream_kit.py, colors in dream_colors.py, rooms in dream_looks.py."""
import importlib, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dream_colors
from dream_kit import S
dream_colors.write()
for m in ('dream_beach', 'dream_loft', 'dream_kids'): importlib.import_module(m)
S.write()
for m in ('dream_surfaces', 'dream_looks'):
    if os.path.exists(os.path.join(HERE, m + '.py')): importlib.import_module(m).write()
