"""The company she runs: the top floor with the front office, the giant office, the balcony and the dressing room, and the lobby downstairs.
Writes src/data/rooms/hq*.json and src/data/places/hq.json (and hqlobby.json). Change this, not the JSON: python3 tools/more_hq.py"""
import json, math, os
from townkit import *
from townkit import rnd
import townkit
from more_rooms import Room
from homes import it, onto, hung

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, "../src/data")
BRASS, MARBLE, WHITE, WALNUT, DARK, CREAM = "#d8b26a", "#f4efe8", "#fffaf4", "#6b4531", "#3a2f33", "#f6ecdf"
WALL = 0.184
# ---------------------------------------------------------------- the top floor
FW, OW, BW, CW = 7.4, 11.4, 4.4, 5.4; D_ = 6.2; Z = -D_ / 2
OX = 0.0; FX = -(OW / 2 + WALL + FW / 2); BX = OW / 2 + WALL + BW / 2; CX = BX + BW / 2 + 9 + CW / 2
LIFT = -2.75


def number(room):
    for i, o in enumerate(room["start"]["items"]): o["id"] = o["id"] or f"s{i}"
    return room


def base(id, w, d, h, x, items, look, **k):
    r = {"id": id, "w": w, "d": d, "h": h, "window": {"x": 0, "y": 0, "w": 0, "h": 0}, "door": {"x": 0, "w": 0, "h": 0}, "spawn": [0, 1.2], "at": [x, 0], "sees": "high", **k, "boxes": []}
    r["start"] = {"window": {"id": "slim", "col": 4}, "curtain": {"id": "none", "col": 0}, "door": {"id": "steel", "col": 4}, "mood": {"id": "clear", "col": 0}, **{a: {"id": b, "col": c} for a, (b, c) in look.items()}, "items": items}; return number(r)


def front():
    """Two desks under her portrait: the first thing she sees when the elevator opens."""
    return base("hqfront", FW, D_, 4.3, FX, [
        it("hq-front-wave", -0.62, -1.2, 0, 1, id="deska"), it("hq-front-shell", 1.98, -1.2, 0, 5, id="deskb"), hung("hq-portrait", "back", 0.68, 1.98, 0, id="portrait"),
        it("paris-rug", 0.68, 0.75, 0, 1), it("dune-olive-tree", -1.62, -2.55, 0, 0), it("quiet-tree", 3.2, -2.55, 0, 0), hung("hq-screens", "right", -1.25, 2.35, 0, id="screens"), it("quiet-lounge", -2.95, 2.1, 1, 1), it("quiet-lounge", 3.0, -0.75, 3, 1),
        it("quiet-pendant", -0.62, -1.2, 0, 0, lit=1), it("quiet-pendant", 1.98, -1.2, 0, 0, lit=1)],
        {"wall": ("marblewall", 1), "floor": ("palaceparquet", 0)}, door={"x": LIFT, "w": 1.4, "h": 2.3}, arch={"hang": 3.9, "crown": 0.2}, gaps=[{"side": "right", "z0": 0.7, "z1": 2.6, "h": 2.9}], clear=[{"x": LIFT, "z": -2.4, "w": 1.9, "d": 1.4}, {"x": -3.3, "z": 0.4, "w": 0.9, "d": 1.8}, {"x": 3.2, "z": 1.65, "w": 1.0, "d": 1.9}])


def office():
    """The giant one: glass on two sides, five metres high."""
    return base("hq", OW, D_, 5.2, OX, [
        it("hq-rug", 1.0, 0.55, 0, 0), it("hq-desk", 1.75, -1.35, 0, 0, id="desk"), it("hq-chair", 1.75, -2.25, 0, 0, id="chair"),
        onto("desk", "hq-button", 0.82, 0.25, 0, y=0.8, id="button"), onto("desk", "hq-intercom", -0.62, 0.3, 0, y=0.8, id="intercom"), onto("desk", "city-bouquet", -0.98, -0.12, 0, y=0.8), onto("desk", "banker-lamp", 0.98, -0.2, 0, y=0.8, lit=1),
        it("hq-sofa", -1.85, -2.2, 0, 1, id="sofa"), it("quiet-coffee", -1.85, -0.95, 0, 0, id="low"), onto("low", "quiet-tray", -0.3, 0, 0, y=0.34), onto("low", "quiet-books", 0.35, 0.05, 0, y=0.34), it("quiet-lounge", -3.35, 0.05, 1, 3), it("quiet-lounge", -0.45, 0.3, 2, 3),
        it("hq-bar", 4.45, -2.6, 0, 0, id="bar"), it("hq-water", -5.36, -0.75, 1, 0, id="water"), it("loft-big-palm", 5.0, -0.95, 0, 1), it("loft-fig-tree", -3.9, 2.5, 0, 0), it("hq-scooter", -4.6, 0.95, 1, 0, id="scooter"), it("globe", 4.9, 0.35, 0, 0), it("hq-rings", 0.6, 0.0, 0, 0, lit=1, id="lamp")],
        {"wall": ("boiserie", 1), "floor": ("oakbone", 0)}, window={"x": 1.0, "y": 2.58, "w": 9.0, "h": 4.7}, gaps=[{"side": "left", "z0": 0.7, "z1": 2.6, "h": 2.9}, {"side": "right", "z0": 0.95, "z1": 2.75, "h": 2.9}], inner=[{"x": -4.72, "w": 1.0, "h": 2.2, "to": "hqcloset"}],
        arch={"hang": 3.75, "crown": 0.22, "windows": [{"side": "right", "x": -1.15, "y": 2.58, "w": 3.6, "h": 4.7}]}, clear=[{"x": -4.72, "z": -2.45, "w": 1.9, "d": 1.3}, {"x": -5.2, "z": 1.65, "w": 1.0, "d": 1.9}, {"x": 5.2, "z": 1.85, "w": 1.0, "d": 1.8}])


def balcony():
    return base("hqbalcony", BW, D_, 2.8, BX, [
        it("patio-sofa", 0.2, -2.45, 0, 4), it("fire-bowl", 0.2, -1.25, 0, 4), it("topiary", -1.75, -2.65, 0, 0), it("telescope", 1.6, -0.55, 0, 0, id="scope"), it("sun-lounger", 0.9, 1.75, 1, 5), it("long-planter", 1.85, 0.75, 3, 0), it("string-lights", 0.2, -2.86, 0, 0)],
        {"wall": ("paint", 0), "floor": ("oldboards", 4)}, open={"rails": ["back", "right"], "style": "gold"}, gaps=[{"side": "left", "z0": 0.95, "z1": 2.75, "h": 2.9}], clear=[{"x": -1.7, "z": 1.85, "w": 1.0, "d": 1.8}])


def closet():
    c = 3; return base("hqcloset", CW, 5.2, 3.6, CX, [
        it("closet-coats", -1.0, -2.31, 0, c), it("closet-shoe-wall", 0.2, -2.31, 0, c), it("closet-bag-shelves", 1.4, -2.31, 0, c), it("closet-dresses", -2.41, -0.55, 1, c), it("closet-sweaters", -2.41, 0.6, 1, c), it("closet-tops", 2.41, -0.55, 3, c), it("closet-three-mirror", 2.45, 0.95, 3, c),
        it("closet-island", 0.2, -0.45, 0, c, id="isle"), onto("isle", "closet-jewel-tree", -0.45, 0, c, y=0.94), onto("isle", "paris-flowers", 0.45, 0, 0, y=0.94), it("closet-pouf", 0.2, 1.1, 0, c), it("paris-rug", 0.2, 0.2, 0, 1), it("closet-chandelier", 0.2, -0.45, 0, c, lit=1)],
        {"wall": ("giltpanel", 2), "floor": ("oakbone", 1)}, kind="closet", arch={"crown": 0.18}, inner=[{"x": -2.05, "w": 1.0, "h": 2.2, "to": "hq"}], clear=[{"x": -2.05, "z": -2.0, "w": 1.1, "d": 1.2}])


def lift_doors():
    """Brass doors with a fan of rays. Groups l and r slide."""
    p = [B(2.0, 2.86, 0.3, 0, 0, 0, MARBLE, r=0.03, f="marble"), B(1.5, 2.34, 0.05, 0, 0, 0.13, "#ffe9c4"), B(1.24, 1.2, 0.03, 0, 0.8, 0.15, "#e9f2f0", r=0.01), B(1.3, 0.05, 0.08, 0, 0.72, 0.17, BRASS)]
    p += [B(0.09, 2.42, 0.2, s * 0.82, 0, 0.2, BRASS, r=0.02, f="metal") for s in (-1, 1)] + [B(1.76, 0.12, 0.22, 0, 2.36, 0.2, BRASS, r=0.02, f="metal")]
    p += [part("flat", [0.05, 0.3, 0.02], [math.sin(math.radians(a)) * 0.24, 2.5 + math.cos(math.radians(a)) * 0.22, 0.17], BRASS, shape="tri", e=[0, 0, 180 - a], f="metal") for a in range(-75, 76, 25)]
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.77, 2.34, 0.05, s * 0.387, 0.02, 0.24, BRASS, r=0.01, g=g, f="metal"), B(0.66, 2.2, 0.02, s * 0.387, 0.09, 0.258, "#4f3527", r=0, g=g, f="woody")]
        p += [B(0.018, 1.5, 0.012, s * (0.06 + i * 0.075), 0.3 + i * 0.07, 0.272, BRASS, r=0, g=g, f="metal") for i in range(9)] + [part("torus", [0.2, 0.014, 180], [s * 0.05, 1.15, 0.278], BRASS, n=14, e=[0, 0, 90 if s < 0 else -90], g=g, f="metal")]
    return p + [B(0.13, 0.32, 0.06, 1.16, 1.0, 0.0, BRASS, r=0.02, f="metal"), S(0.04, 0.04, 0.03, 1.16, 1.15, 0.05, "#ffe08a", n=8, g="glow")]


def double_doors():
    """The way to the boardroom: high walnut doors with brass bars. Groups l and r swing."""
    p = [B(1.9, 2.62, 0.1, 0, 0, 0, BRASS, r=0.02, f="metal"), B(1.7, 2.46, 0.06, 0, 0, 0.03, "#ffe3b0")]
    for s, g in ((-1, "l"), (1, "r")):
        p += [B(0.83, 2.44, 0.06, s * 0.42, 0.01, 0.07, WALNUT, r=0.01, f="woody", g=g), B(0.62, 0.9, 0.02, s * 0.42, 0.2, 0.1, "#7d5540", r=0, f="woody", g=g), B(0.62, 0.98, 0.02, s * 0.42, 1.26, 0.1, "#7d5540", r=0, f="woody", g=g), B(0.035, 0.7, 0.05, s * 0.09, 0.85, 0.12, BRASS, r=0.01, f="metal", g=g)]
    return p


def hq():
    q = Room(); lx = FX + LIFT
    q.quiet(lift_doors(), at=(lx, Z + 0.02), id="lift"); q.tap("out", "Elevator", (lx, 0, Z + 0.15), (1.9, 2.0, 0.5), icon="hq-lift", stand=[lx, -2.1], face=180)
    bx = FX - FW / 2; q.quiet(double_doors(), at=(bx + 0.03, 0.4), ry=90, id="doors"); q.tap("board", "Boardroom", (bx + 0.1, 0, 0.4), (0.3, 2.3, 1.8), icon="hq-board", stand=[bx + 0.7, 0.4], face=-90)
    q.tap("curtain", "Look outside", (1.0, 0.9, Z + 0.1), (0.9, 1.9, 0.2), stand=[0.25, -2.2], face=180)
    # What holds the top floor up, seen from close by: the tower goes on under the rooms.
    x0, x1 = FX - FW / 2 - 0.3, BX + BW / 2 + 0.1; w = x1 - x0; m = (x0 + x1) / 2; y = -0.27
    q.quiet([B(w, 7, 0.4, m, y - 7, 2.7, "#cfd8dc"), B(w + 0.2, 0.16, 0.6, m, y - 0.16, 2.72, BRASS, f="metal")] + [B(1.36, 1.5, 0.06, x0 + 0.95 + i * 1.62, y - 2.05 - j * 1.9, 2.9, ("#bfe3ee", "#d8eef2", "#ffe3b0")[(i * 5 + j * 3) % 3], g="pane") for i in range(int(w / 1.62)) for j in range(3)] + [B(0.1, 7, 0.1, x0 + 0.14 + i * 1.62, y - 7, 2.94, BRASS) for i in range(int(w / 1.62) + 1)])
    return {"id": "hq", "name": "My office", "icon": "hq-office", "kind": "room", "area": [round(FX - FW / 2, 3), Z, round(CX + CW / 2, 3), -Z], "room": {"w": OW, "d": D_, "h": 5.2, "wall": WHITE, "floor": CREAM, "bare": True}, "view": {"tall": 5.6, "wide": 4.6},
            "arrive": {"start": {"at": [lx, -2.0]}, "lift": {"at": [lx, -2.0]}, "board": {"at": [round(bx + 0.8, 3), 0.4]}, "desk": {"at": [0.0, 1.4]}}, "props": q.props, "taps": q.taps, "lamps": []}


PLACES = {"hq": hq}
ICONS = ("hq-lift", "hq-board", "hq-office", "hq-tower", "coffee")
def main():
    keep = townkit.BASIC; townkit.BASIC = keep + ICONS
    for f in (front, office, balcony, closet):
        r = f(); open(os.path.join(DATA, "rooms", r["id"] + ".json"), "w").write(json.dumps(rnd(r), indent=1))
    for i, f in PLACES.items(): save(os.path.join(DATA, "places", i + ".json"), f())
    townkit.BASIC = keep


if __name__ == "__main__": main()
