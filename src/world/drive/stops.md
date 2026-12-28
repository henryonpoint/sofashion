<!--
Pull-in spots in the home town (src/data/roads/home.json, `yards`): free, flat ground, 24 m across, touching the road, nothing of the town stands on them.
  coast        at [140, -221]  r 12   sea side of the coast road, between the water park and the beach; the road runs east-west (z about -201), the sea is to the north (-z)
  avenue-mall  at [-34, -60]   r 12   west side of the Avenue, half way between Main Street and the mall; enter from the east (the Avenue is at x about -6)
  garden       at [-128, 128]  r 12   south side of Garden Lane, west of the houses; enter from the north (the road runs from [-160, 92] to [-112, 116])
  (lookout     at [-244, -142.5] r 9    on the hill road; the town map uses it itself)
  Smaller circles after these in `yards` are the ways in from the road: [140, -209] r 7, [-17, -60] r 8, [-126, 118] r 7. Keep them free as well.
The map is written by tools/roads_home.py. It keeps every stop that has an `act`, so add yours to home.json and it stays.
-->
