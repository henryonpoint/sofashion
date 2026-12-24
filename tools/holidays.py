"""Holiday decorations: writes src/data/items-holiday.json, colors-holiday.json and holidays.json (which things a holiday lays over a room, and in which colors).
Run: python3 tools/holidays.py      Trees, garlands, flowers and ribbon are drawn in src/view/festive.ts. The things are in fest_winter.py and fest_year.py.
How a room is decorated from these steps is explained in src/game/holidays.ts."""
from fest_year import *

S.save()

HOLIDAYS = []
HOME = ["living", "studio"]
EAT = ["dining", "kitchen", "living", "studio"]
SLEEP = ["bed", "kids"]
WALLS = ["living", "dining", "kitchen", "bed", "kids", "studio", "bath", "powder", "closet"]
SMALL = ["bath", "powder", "closet"]


def step(at, *tries, n=None, only=None):
    d = {"at": at, "try": ["hol-" + t for t in tries]}
    if n:
        d["n"] = n
    if only:
        d["in"] = only
    return d


def pal(id, name, dots, swap=None, **cols):
    """Color set → the name of one of its ways. Sets are written without `hol_`."""
    d = {"id": id, "name": name, "dots": dots.split(), "col": {f"hol-{k}": way(f"hol-{k}", v) for k, v in cols.items()}}
    if swap:
        d["swap"] = {"hol-" + a: "hol-" + b for a, b in swap.items()}
    return d


def holiday(id, name, season, palettes, *steps):
    HOLIDAYS.append({"id": id, "name": name, "pic": "f-" + id, "season": season, "palettes": palettes, "steps": list(steps)})


holiday("christmas", "Christmas", "winter", [
    pal("classic", "Red, green and gold", "#3f7a58 #b8303a #d9a94e", xmas="classic", gift="classic", candle="classic", table="classic", ginger="classic", cocoa="classic", cracker="classic", star="gold", snow="classic", cloth="tartan"),
    pal("winter", "Winter white and silver", "#dfe8e4 #f7f9fb #aebccb", swap={"tree": "tree-flocked"}, xmas="winter", flock="winter", gift="winter", candle="silver", table="winter", ginger="winter", cocoa="winter", cracker="winter", star="white", snow="winter", cloth="winter"),
    pal("blush", "Blush and champagne", "#f3cfc6 #e6c77f #fbf1ea", swap={"tree": "tree-bows"}, xmas="blush", flock="blush", gift="blush", candle="blush", table="blush", ginger="blush", cocoa="blush", cracker="blush", star="blush", snow="blush", cloth="blush"),
],
    step("tree", "tree", "tree-slim", only=HOME), step("tree", "tree-slim", only=["bed", "dining", "kids", "out"]), step("gifts", "presents", "present-tower", n=2, only=HOME + ["bed", "kids", "dining"]),
    step("front", "stockings"), step("mantel", "mantel", "cone-trees", "tapers"), step("over", "garland", only=WALLS), step("door", "wreath"),
    step("table", "runner", "runner-short", "pillars", "tapers", "window-candle"), step("setting", "setting", only=EAT), step("coffee", "cocoa", "runner-short", "pillars", "gingerbread", n=2),
    step("shelf", "village", "gingerbread", "cracker", "cone-trees", "globe", "deer", "tree-mini", n=6), step("night", "globe", "tree-mini", "present", n=2), step("sill", "window-candle", n=5),
    step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"), step("hang", "paper-star", only=["bed", "kids", "dining"]), step("floor", "lanterns", only=["living", "out"] + SMALL, n=2))

holiday("hanukkah", "Hanukkah", "winter", [
    pal("silver", "Blue, white and silver", "#3d6ea5 #f7f9fb #c9d0d6", light="silver", gift="blue", candle="blue", party="silver", cloth="blue", table="blue", star="silver"),
    pal("gold", "Navy, cream and gold", "#1c2f4f #f3ead9 #d9a94e", light="gold", gift="blue", candle="navy", party="gold", cloth="navy", table="blue", star="gold"),
    pal("bronze", "Soft blue and bronze", "#8fa9c4 #fbf5e9 #a2764a", light="bronze", gift="winter", candle="blue", party="silver", cloth="winter", table="winter", star="navy"),
],
    step("mantel", "menorah"), step("sill", "menorah", only=HOME + ["dining"]), step("table", "blue-table", "menorah", "pillars", "tapers", "window-candle"), step("setting", "setting", only=EAT), step("shelf", "menorah", "dreidels", "donuts", "pillars", n=5, only=HOME + ["dining", "kitchen", "kids", "closet"]), step("shelf", "pillars", "dreidels", n=2, only=["bed"]),
    step("coffee", "dreidels", "donuts", "pillars", n=2), step("over", "starline", only=WALLS), step("gifts", "presents", "present-tower", n=2, only=HOME + ["bed", "kids"]), step("night", "dreidels", "window-candle", n=2), step("sill", "window-candle", n=5),
    step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"), step("hang", "paper-stars", only=["bed", "kids", "dining"] + HOME), step("floor", "lanterns", only=["living", "out"] + SMALL, n=2))

holiday("newyear", "New Year", "winter", [
    pal("gold", "Gold and silver", "#e6c77f #e4e9ee #fbf6ec", party="gold", candle="brass", table="winter", cloth="gold", star="gold"),
    pal("silver", "All silver", "#e4e9ee #aebccb #ffffff", party="silver", candle="silver", table="winter", cloth="winter", star="white"),
    pal("black", "Black tie", "#3a3737 #e6c77f #fbf6ec", party="black", candle="black", table="winter", cloth="black", star="gold"),
    pal("blush", "Rosy", "#f3d2ca #e2b09a #fbf1ea", party="blush", candle="blush", table="blush", cloth="blush", star="blush"),
],
    step("hang", "disco-trio", "disco", only=HOME + ["dining"]), step("hang", "balloon-sky", only=WALLS), step("tree", "balloons", n=2, only=HOME + ["bed", "kids", "dining", "out"] + SMALL), step("floor", "disco-pile", only=HOME + ["bed", "out"]), step("over", "starline", only=WALLS),
    step("table", "coupes", "ice-bucket", "tapers"), step("setting", "setting", only=EAT), step("coffee", "coupes", "ice-bucket", "pillars", n=2), step("shelf", "ice-bucket", "tapers", "coupes", "pillars", n=5), step("mantel", "coupes", "tapers"), step("night", "ice-bucket", "window-candle", n=2),
    step("sill", "window-candle", n=5), step("rug", "confetti", only=HOME + ["out"]), step("sofa", "cushion-bow", n=2), step("bed", "throw"))

holiday("lunar", "Lunar New Year", "winter", [
    pal("red", "Red and gold", "#c8232c #d9a94e #f6b9c4", lunar="red", plum="pink", candle="red", table="red", cloth="red"),
    pal("coral", "Coral and blossom", "#dc5a48 #f0b7c3 #d9a94e", lunar="coral", plum="coral", candle="blush", table="blush", cloth="blush"),
    pal("gold", "Gold and red", "#e0b04e #c8232c #fbf6ec", lunar="gold", plum="white", candle="brass", table="red", cloth="gold"),
],
    step("over", "lantern-string", only=WALLS), step("tree", "plum", n=2, only=HOME + ["bed", "kids", "dining"]), step("hang", "lantern-trio", "lantern"), step("floor", "citrus", n=2, only=HOME + ["dining", "kitchen", "out"] + SMALL), step("door", "knot"),
    step("table", "tangerines", "envelopes", "tapers"), step("setting", "setting", only=EAT), step("coffee", "tangerines", "envelopes", "tapers", n=2), step("shelf", "envelopes", "tangerines", "tapers", n=5), step("mantel", "tangerines", "tapers"), step("night", "envelopes", "window-candle", n=2),
    step("sill", "window-candle", n=5), step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"))

holiday("valentine", "Valentine's Day", "winter", [
    pal("red", "Red roses", "#b3202f #d94f63 #f5e0dc", rose="red", candle="red", table="red", party="blush", cloth="red"),
    pal("blush", "Blush and cream", "#f0b9b9 #fbeae4 #d58a8f", rose="blush", candle="blush", table="blush", party="blush", cloth="blush"),
    pal("cream", "Cream and rose gold", "#f7ead8 #f3cfc4 #c98f86", rose="cream", candle="brass", table="blush", party="gold", cloth="winter"),
],
    step("over", "rose-garland", only=WALLS), step("table", "roses", "tapers"), step("setting", "setting", only=EAT), step("coffee", "letters", "chocolates", "rose-box", n=2), step("shelf", "roses", "letters", "tapers", "rose-box", "chocolates", n=6), step("mantel", "roses", "tapers"),
    step("night", "rose-box", "chocolates", "window-candle", n=2), step("sill", "window-candle", n=5), step("tree", "balloons", only=HOME + ["bed", "kids"]), step("floor", "lanterns", n=2), step("sofa", "cushion-bow", n=2), step("bed", "throw"))

holiday("easter", "Easter and spring", "spring", [
    pal("pastel", "Soft pastels", "#f0b7c3 #a9c8de #fbf6ec", spring="pastel", candle="blush", table="spring", cloth="spring", gift="blush"),
    pal("butter", "Butter yellow", "#f2d37a #dfe6cf #f7f1e6", spring="butter", candle="sage", table="butter", cloth="butter", gift="natural"),
    pal("lilac", "Lilac and cream", "#c3add6 #f5e2a0 #f3ead9", spring="lilac", candle="silver", table="spring", cloth="plum", gift="winter"),
    pal("white", "White and rattan", "#fdfaf2 #cba67c #7d977f", spring="white", candle="sage", table="natural", cloth="natural", gift="natural"),
],
    step("over", "blossom-garland", only=WALLS), step("door", "spring-wreath"), step("table", "tulips", "egg-bowl", "bunnies", "window-candle"), step("setting", "setting", only=EAT), step("coffee", "egg-bowl", "bunnies", "tulips", n=2), step("shelf", "egg-branches", "tulips", "bunnies", "egg-bowl", n=6), step("mantel", "bunnies", "egg-bowl"),
    step("night", "bunnies", "egg-bowl", n=2), step("sill", "bunnies", "tulips", n=3), step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"), step("floor", "lanterns", n=2, only=["out", "living"] + SMALL))

holiday("july", "Fourth of July", "summer", [
    pal("classic", "Red, white and blue", "#b8303a #f7f1e6 #27466f", summer="classic", candle="navy", table="summer", party="blue", cloth="blue"),
    pal("faded", "Faded linen", "#c9706a #f7f1e6 #7f9fbd", summer="faded", candle="blue", table="winter", party="blue", cloth="blue"),
    pal("citrus", "Summer citrus", "#f2c14e #fbf6ec #7fa06a", summer="citrus", candle="sage", table="butter", party="butter", cloth="butter"),
],
    step("over", "bunting", only=HOME + ["dining", "kitchen", "kids"] + SMALL), step("over", "festoon", only=["bed"]), step("wall", "paper-fans", only=WALLS), step("table", "picnic", "lemonade", "pillars"), step("setting", "setting", only=EAT), step("coffee", "picnic", "lemonade", "pillars", n=2), step("shelf", "lemonade", "pillars", "ice-bucket", n=4), step("mantel", "pillars"),
    step("night", "window-candle", n=2), step("sill", "window-candle", n=5), step("tree", "balloons", n=2, only=HOME + ["out", "kids", "dining"]), step("floor", "lanterns", n=3), step("sofa", "cushion", n=2), step("bed", "throw"))

holiday("halloween", "Halloween", "autumn", [
    pal("classic", "Pumpkin and black", "#d9702e #f1e3cd #2b2828", hallow="classic", candle="black", table="autumn", cloth="black"),
    pal("white", "Bone and gold", "#efe6d6 #c9bfae #d9a94e", hallow="white", candle="black", table="winter", cloth="natural"),
    pal("moody", "Plum and midnight", "#5b3a4e #3b3340 #d9a94e", hallow="moody", candle="black", table="plum", cloth="plum"),
],
    step("wall", "bats", only=WALLS), step("tree", "bat-branches", only=HOME + ["bed", "kids", "dining"]), step("floor", "jacks", n=2, only=HOME + ["bed", "kids", "dining", "kitchen", "out"] + SMALL), step("table", "cauldron", "candelabra", "velvet-pumpkins"), step("setting", "setting", only=EAT),
    step("coffee", "velvet-pumpkins", "cauldron", "candelabra", n=2), step("shelf", "candelabra", "velvet-pumpkins", "jack-small", n=6), step("mantel", "candelabra", "velvet-pumpkins"), step("night", "jack-small", n=2), step("sill", "jack-small", "window-candle", n=5), step("sofa", "cushion-bow", n=2), step("bed", "throw"), step("floor", "lanterns", only=["bath", "powder", "out"]))

holiday("thanksgiving", "Thanksgiving", "autumn", [
    pal("harvest", "Pumpkin and wheat", "#d0733a #efe0c6 #c99a4a", autumn="harvest", candle="autumn", table="autumn", cloth="rust"),
    pal("muted", "Oat and clay", "#b98a6a #efe6d6 #a89a6c", autumn="muted", candle="autumn", table="natural", cloth="natural"),
    pal("plum", "Plum and copper", "#8a4150 #e2c9b0 #a97a48", autumn="plum", candle="autumn", table="plum", cloth="plum"),
    pal("sage", "Sage and cream", "#8c9f7c #f3ead9 #c2a566", autumn="sage", candle="sage", table="forest", cloth="green"),
],
    step("over", "leaf-garland", only=WALLS), step("door", "autumn-wreath"), step("floor", "pumpkin-stack", n=2, only=HOME + ["dining", "kitchen", "out", "kids"]), step("table", "harvest-runner", "turkey", "gourds", "pillars", "tapers", "window-candle"), step("setting", "setting", only=EAT),
    step("coffee", "gourds", "pie-stand", "pillars", n=2), step("shelf", "turkey", "pie-stand", "wheat", "gourds", n=6, only=["dining", "kitchen", "living", "studio"]), step("shelf", "wheat", "gourds", "pillars", n=4, only=["bed", "kids", "bath", "powder", "closet"]), step("mantel", "gourds", "wheat"), step("night", "wheat", "window-candle", n=2), step("sill", "window-candle", n=5),
    step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"), step("floor", "lanterns", only=["bath", "powder", "closet", "out", "bed"]))

holiday("diwali", "Diwali", "autumn", [
    pal("marigold", "Marigold and magenta", "#f09a24 #f6c544 #a3254f", diwali="marigold", candle="brass", table="marigold", cloth="magenta", star="gold"),
    pal("magenta", "Pink and plum", "#c22a68 #f3a83a #5b3a6e", diwali="magenta", candle="brass", table="marigold", cloth="plum", star="blush"),
    pal("ivory", "Ivory and saffron", "#fbf1d9 #f3b04f #c0533a", diwali="ivory", candle="brass", table="marigold", cloth="gold", star="gold"),
],
    step("over", "marigolds", only=WALLS), step("rug", "rangoli"), step("floor", "brass-lamp", n=2), step("table", "diyas", "sweets", "tapers"), step("setting", "setting", only=EAT), step("coffee", "diyas", "sweets", n=2), step("shelf", "diyas", "sweets", "diya", n=6), step("mantel", "diyas"), step("night", "diya", n=2), step("sill", "diya", n=7),
    step("hang", "paper-star", only=["bed", "kids", "dining", "living", "studio"]), step("sofa", "cushion", "cushion-bow", n=2), step("bed", "throw"))

holiday("birthday", "Birthday", "summer", [
    pal("blush", "Blush and gold", "#f3d2ca #e2b09a #fbf1ea", party="blush", cake="cream", gift="blush", candle="blush", table="blush", cloth="blush", rose="blush"),
    pal("sage", "Sage and white", "#b7c7a0 #fbf6ec #6f8f62", party="sage", cake="sage", gift="natural", candle="sage", table="natural", cloth="natural", rose="cream"),
    pal("butter", "Sunny", "#f5e2a0 #f0b7c3 #fbf6ec", party="butter", cake="cocoa", gift="party", candle="blush", table="butter", cloth="butter", rose="butter"),
    pal("black", "Evening party", "#3a3737 #e6c77f #fbf6ec", party="black", cake="cream", gift="party", candle="black", table="winter", cloth="black", rose="red"),
],
    step("floor", "balloon-arch", only=HOME + ["dining", "kids", "out"]), step("over", "pennants", only=WALLS), step("tree", "balloons", n=2, only=HOME + ["bed", "kids", "dining", "out"] + SMALL), step("hang", "balloon-sky", only=WALLS), step("table", "cake", "roses", "window-candle"), step("setting", "setting", only=EAT), step("coffee", "cake", "coupes", "roses", n=2),
    step("shelf", "cake", "roses", "present", "coupes", n=5), step("mantel", "roses", "present"), step("gifts", "presents", "present-tower", n=2, only=HOME + ["bed", "kids", "dining"]), step("night", "present", n=2), step("sill", "present", "window-candle", n=3), step("rug", "confetti", only=HOME + ["kids", "out"]), step("sofa", "cushion-bow", n=2), step("bed", "throw"))

with open(os.path.join(DATA, "holidays.json"), "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(h, separators=(",", ":"), ensure_ascii=False) for h in HOLIDAYS) + "\n]\n")
ids = {i["id"] for i in S.items}
used = {t for h in HOLIDAYS for s in h["steps"] for t in s["try"]} | {t for h in HOLIDAYS for p in h["palettes"] for t in p.get("swap", {}).values()}
assert used <= ids, used - ids
for h in HOLIDAYS:  # Every palette must know a color for everything the holiday can place.
    for p in h["palettes"]:
        need = {next(i["cols"] for i in S.items if i["id"] == p.get("swap", {}).get(t, t)) for s in h["steps"] for t in s["try"]}
        assert need <= set(p["col"]), (h["id"], p["id"], need - set(p["col"]))
print(len(HOLIDAYS), "holidays;", "only by hand:", ", ".join(sorted(ids - used)))
