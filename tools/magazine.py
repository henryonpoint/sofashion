"""Writes the magazine collection: items-mag-<style>.json, colors-magazine.json, surfaces-magazine.json and looks/<style>.json.
Run: python3 tools/magazine.py. Furniture is in tools/mag_<style>.py, building blocks in mag_kit.py, colors in mag_colors.py, rooms in mag_looks.py."""
import importlib, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mag_colors, mag_surfaces
mag_colors.write(); mag_surfaces.write()
for s in ('quiet', 'paris', 'midcentury', 'coastal', 'farmhouse', 'deco'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'mag_{s}.py')): importlib.import_module(f'mag_{s}').S.write()
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mag_looks.py')): importlib.import_module('mag_looks').write()
