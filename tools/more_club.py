"""Prism, the big dance club at the end of the pier: what stands in the hall. The hall itself, its lights and its crowd are made in src/world/club/.
The hall is round: its middle is at (0, -1.5). 0 degrees is the back, 90 the right side.
Run it alone: python3 tools/more_club.py"""
import math, os
from townkit import *
from more_rooms import Room

MID = -1.5


def spot(deg, r): a = math.radians(deg); return [math.sin(a) * r, MID - math.cos(a) * r]


def club():
    q = Room()
    q.quiet([B(0.02, 0.02, 0.02, 0, -1, 0, "#241246")])
    q.tap("out", "Go outside", (11.4, 0, 6.2), (0.4, 2.4, 1.6), icon="go-out", stand=[10.2, 4.6], face=60)
    q.tap("dance", "Dance", (0, 0, 4.4), (1.6, 0.5, 1.2), icon="cb-dance", stand=[0, 5.0], face=180)
    return {"id": "club", "name": "Dance club", "icon": "cb-club", "kind": "room", "area": [-13.8, -15.4, 13.8, 10.2], "view": {"tall": 7.9, "wide": 4.7, "y": 2.75, "pitch": 11, "portrait": {"tall": 10.4, "wide": 4.6, "y": 3.35, "pitch": 11}},
            "arrive": {"start": {"at": [0, 5.4], "face": 180}}, "props": q.props, "taps": q.taps, "lamps": []}


if __name__ == "__main__":
    save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/data/places/club.json"), club())
