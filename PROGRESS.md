# Progress

## Character creator (the current opening screen)
- The design was approved, then the face was made rounder and fuller (the `soft` base shape in `src/view/girl.ts`). The game opens in the creator: face shape, skin, nose, freckles, eyes, brows, mouth, teeth, hair (12 styles, 4 textures, 4 bangs, 22 colors, second color), makeup, stickers, nails and outfit colors, with sliders, a surprise button, undo and redo. Then a name, then a page of saved people (up to 12).
- `src/data/creator.json` lists every choice and draws the whole menu. Saves store positions in its lists, so only add to the END of a list.
- `src/view/paint.ts` paints the face, `src/view/girl.ts` reshapes the head and draws her, `src/view/studio.ts` is the camera and movement.
- Shapes are made by `tools/body.py`, then `tools/hair.py` (needs Python with numpy, scipy, scikit-image, trimesh, embreex, fast-simplification). Button pictures: `npx vite --port 5199`, then `node tools/thumbs.cjs`.
- The build stops when the first download passes 10 MB, counted as it travels. Hair and detailed clothes load as they are first used and are then kept for offline play. After a build run `node tools/check-offline.cjs`.
- The world's base is in place (see `docs/WORLD.md`): walking, doors, camera, time of day, seasons, saving, map. Places are being built on it.
- Outdoors is built: Downtown, the park and the beach, each in four seasons and three times of day, with hidden surprises. Made by `tools/town.py`.
- The avenue is built, with the subway (stops at Downtown, the park, the avenue and the beach), the bakery (decorate a cake), the arcade (claw machine, dance floor, music drop) and the furniture showroom (try and buy).
- Work is built: a fashion magazine in a tower Downtown with a glass elevator. Four activities (magazine cover, fabric, photo shoot, sample closet) earn work stars; 4 open her own office and 10 the corner office. Covers she makes are kept as small pictures and hang on her walls and on the tower.

## The Amalfi coast
- Third tab on the map. She flies there, her car comes along. Its scripts are a third small download (`Italy` in `vite.config.ts`), kept for offline after the first flight.
- Harbor village (`it-village`): gelato, lunch, plate painting, Italian clothes, rowing, swimming, skipping stones, music, fountain. Neighbors Pia and Nico.
- Coast road (`it-drive`, `src/world/italy/`): from the village to the cape with viewpoints, lemon stand and tower.
- 14 garments, three recipes, two secrets.
- White villa (`it-villa`, 750 coins): living room with three arches, kitchen, pergola terrace, garden with pool, bedroom, bath, closet. By the gate in the village or its own stop on the coast road. Eight Italian pieces that work in every home.
- Plates she paints are kept (words in `owned`, `src/game/dishes.ts`) and hang on walls from "My designs". With no net and a place not stored yet, she shows a cloud and a crossed-out signal.
- Weak: the coast road is up to 184k triangles and 103 draws at its worst spot on a phone held sideways at night; the mandolin was never heard; plates cannot be thrown away. Christmas for a whole home goes over the 250k aim in landscape (villa 287k, family house 311k): many small pieces, no single one to blame.

## Horses and riding
- The stable (gate in the countryside, or the map) has Hazel the riding teacher and stable horses to ride for free. Honey becomes hers without coins once she has been cared for; other horses are bought and designed (kind, coat, face, socks).
- Care is done by hand on the horse: brush, snack, wash, braid. Tack, blankets and ribbons can be changed. Nine riding garments in the "Riding" style; long gowns ride side-saddle.
- The trail (`src/world/ride/`): meadows, birch wood, stream and pond, bridge, hill, lavender, in four seasons and three times of day. Ten ribbons, a course of six jumps that always ends in a rosette, swing, picnic, bench, deer and sheep, two secrets. Nothing can go wrong.
- The horse is one mesh with its own bones and gaits (`src/view/horse/`). Horse names never leave the device.
- `node tools/clothes-thumbs.cjs [port] add` draws only the missing clothes pictures.
- Riding with up to two friends who are with her (`src/world/ride/friend.ts`), on every ride. Three rides: the trail, the beach (`beachride`, from the rail at the beach) and the French lavender and sunflowers (`fr-ride`, from the rail in the French countryside, in the French download). Her own horse grazes by the country house.
- Weak: never tried on a real phone, hoof sounds never heard, tall sunflowers can hide the riders for a moment, a straight edge shows in the far hills from the hilltop bench, the countryside is the heaviest place (up to about 205k triangles held sideways).

## Cars and driving
- 14 cars, 40 to 750 coins (free in Free Play), up to 24 owned: scooter, retro mini, small Italian city car, bubble, French classic, open jeep type, pink cruiser, vintage convertible, pickup, SUV, family van with sliding doors, camper, red open sports car, party limousine. Original designs, no brands.
- Showroom and her garage on the Avenue: turn and sit in every car, free test drives, and everything about a car can be changed for free: 80 ready-made looks, paint (also by finger), wheels, wraps, stickers, seats, roof extras, charms, lights, plate, horn, name. Names and plates stay on the device.
- Two maps to drive: the home town and France. By stick, arrow keys, or by tapping where to go. No crashes, no failing; traffic and people give way. Her car waits in 15 outdoor places.
- On the way: snack window, car wash, drive-in movie, crêpe window in Paris, friends and pets riding along, rides for neighbors, stars to collect.
- Checked: 1,795 tests, every trip driven by itself, old saves, offline, repeated visits. Busiest views: town 164k, France 165k triangles, under 90 draws.
- Weak: never tried on a real phone; engine and horns never heard; the limousine cuts sharp corners over the sidewalk when it drives itself; seat fabrics look alike from afar. Left out: arriving at her party by limousine, bolting on wheels, peeling stickers.

## Paris and France
- A plane ride away (`src/world/fly.ts`), with its own tab on the map and its own download (section "France" in `docs/WORLD.md`): the first download got smaller, 9.8 to about 8 MB, because the pictures in the decorating panels now come after the start too.
- Seven places side by side, each from `tools/fr_*.py`: `fr-country` (bike ride, lavender, village), `fr-versailles` (water organ, maze, swans), `fr-eiffel` (boat ride on the Seine, picnic), `fr-champs` (arch, fireworks), `fr-parc` (toy boats, puppets), `fr-louvre` (fountain harp, trick photo), `fr-quarter` (Montmartre: portrait, painting, windmill).
- Rooms: `fr-mode` (gowns), `fr-macarons`, `fr-cafe`, `fr-tower`, `fr-gallery` (nine paintings after old masters whose work is free to use, drawn in code), `fr-jazz` (she plays along, always in key), `fr-cinema` (two silent films of our own), `fr-bistro` (crêpes), `fr-vintage` (scarves).
- Homes: `champs` (350) and `versailles` (900) are new; `paris` moved from Downtown to Montmartre and stays hers when she has it. A home she does not have offers to move in, from any door.
- 32 French clothes and gowns with the style `french`, four neighbors (Margaux, Delphine, Bastien, Etienne), four recipes, French tunes, meeting spots for friends (they ride along on the boat and the bikes).
- Weak: busy streets reach 160,000 to 186,000 triangles in landscape and on a desktop; the widest gown cuts into chairs; the four neighbors have no favors yet; nobody has heard the tunes; never tried on a real phone.

## Friends, parties, the parks and the design studio
- Friends (`src/game/social.ts`, `calls.ts`, `src/world/meet.ts`): contact list, video calls with the real figures, meeting up in town and in both parks, visits at home, meals together, and up to eight friends she designs (`pals`). Everyone is a character in the game; names she types are never uploaded.
- Parties (`src/world/party/`, `src/ui/sheets/party.tsx`): 11 themes, up to six guests, food, decorations, games, photos, in all homes. Soft drinks only. Moving boxes are out of sight while it lasts.
- `funpark` (`src/world/rides/`, `tools/more_funpark.py`): six rides, three games with a sure prize, snacks made by hand. `waterpark` (`src/world/slides/`, `tools/more_water.py`): three slides, lazy river, waves, juice bar, surf suits, a glass roof in winter. The road goes Downtown, beach, amusement park, water park.
- `workshop` on the Avenue (`src/game/pieces*.ts`, `src/view/pieces/`): 12 kinds of furniture she designs herself, real items in every home (save field `pieces`), clients and collections.
- Weak: parties in the greenhouse and the villa reach 260,000 to 274,000 triangles in landscape; some furniture mixes stick out up to 11 cm; never tried on a real phone.

## Groceries and cooking
- 49 dishes from 32 countries and regions, 103 ingredients and 4 free staples, written by `tools/recipes.py`. A recipe is a list of steps (verb, what with, how); `src/world/cook/` plays any of them, with no code for a single recipe.
- `src/game/pantry.ts`: food at home in portions, paying, delivery at 20% extra (rounded up). Older worlds start with the first basket. Nothing spoils, nothing burns, no dish can fail, and stopping early costs nothing.
- `src/world/kitchen.ts`: Cook in every kitchen, the recipe book, running to the store, the courier, serving. The dorm has no kitchen, so no cooking there.
- Stores: `grocery` Downtown and `market` on Garden Lane, one coin cheaper (`src/game/market.ts`), from `tools/more_food.py`.
- Food models are in `src/view/food-kit/`, pictures `i-` and `r-` in `src/ui/art/x-food.ts`.

## The bigger town
- Every storefront that looks open is open. New, all with something to do in them: the mall (`mall`, `mallup`: runway, floor piano, escalators, food court and burger job, photo booth) with records, plush studio, candy bar, denim lab and art shop; the movie theater (`cinema`, `screen`: five original films drawn in code); bowling and karaoke behind the arcade; shoe salon, jeweler and perfume house on the Avenue; flower shop and book shop Downtown; surf shop at the beach.
- Second rooms for the older shops: café roof, bakery kitchen, pet garden, spa, sewing loft (fashion show), furniture show rooms.
- The map (`src/ui/sheets/map.tsx`, `src/data/travel.ts`) is a picture of the town with roads; every shop sits under its part of town. `tests/map.test.ts` fails when a new place is missing from it.
- Rooms are written by `tools/more_*.py`, each run on its own. Neighbours visit the new places (`whereabouts.json`).
- What she makes: paintings (six, save field `paintings`), plush in her colors, denim designs, bouquets and a sticker journal (`journal`) go home or stay hers. Perfume and jewelry stay in their shop's case.
- Weak: small touchables were not all played; busy rooms reach 200,000 triangles on a desktop; a perfume bottle cannot go home; the fashion tower got no extra rooms.

## People and reasons to explore
- 19 neighbours with habits and picture chats, hearts, 14 favors, three wishes a day, 40 secrets, a phone (wishes, friends, favors, photos, secrets), photo mode with an album, coins that fly to the purse, and a wordless welcome.
- Not done: neighbours cannot be invited home, and gifts are coins and stars only.

## The hospital
- Past the dorm hall Downtown, or by map ("Hospital", "Exam room"), or by car. Lobby, ward, her own office, exam room; neighbors Carmen and Ruth, a porter with a wheelchair race, 4 secrets, 3 wishes.
- She works as a doctor in the exam room (`clinic`): 25 troubles in `src/data/clinic.json` (rules `src/game/clinic.ts`, steps `src/world/clinic/steps/`). Every step works by finger or with "Do it"; a wrong tool is only a joke; nothing hurts and nobody is seriously ill.
- Titles from patients helped (`src/game/doctor.ts`): 1, 5, 14, 28. The first opens her office, where the thank-you cards hang.
- 14 work clothes. The locker changes her and gives back exactly what she wore (`own` in the save).
- Friends who are with her wait outside the exam room.
- Weak: never tried on a real phone, sounds never heard; one visit in 26 once stood still at the stethoscope in a test and could not be made to do it again (she can tap again or leave).
- The kids' doctor (`kidsclinic`): a storybook forest room next to the exam room. 12 visits (checkup, knee, hiccups, bead in the nose, loose tooth, frog in the throat, mosquito bite, arm cast, teddy first, "it hurts here", eye test, paint). Each child gets a gift and a high five and leaves a crayon drawing, which also hangs in her office. The height marks on the giraffe stay until the game is closed. All 12 were done by finger and with "Do it" at 390x844 and 844x390; one whole visit also ran at 1280x720 and 360x640 on the built game.

## Her company
- Her glass tower is on the Avenue ("My company" on the map). She founds the company at the front desk: kind, emblem, name (typed or picked, never leaves the device). Rules in `src/game/company.ts` and `src/game/boss.ts`.
- Office with two secretaries, Opal and Rafi, glass elevator, power suit, red button, scooter, hidden closet, growth wall. Sizes at 0, 5, 14 and 28 deals add a roof garden, a landing pad and a golden crown.
- Ten kinds of work in the boardroom (`src/world/boss/`), none can fail: product, contract, pitch, advert, samples, branch, hiring, good cause, video call, team party. Opal's diary says what is next.
- Weak: never tried on a real phone, sounds never heard; opening a branch reaches 63 draws held sideways; people sometimes walk through each other. Left out: flying the helicopter, a watch.

## The star restaurant
- Comet, a glass pavilion on the lake: map, Park, "Star dinner" (`comet`) or "Star kitchen" (`chefkitchen`), or the jetty in the park and a boat (a sleigh in winter). Shared rules in `src/game/restaurant.ts`: stars after 3, 9 and 18 tables, never lost. Our own Star Guide and stars; no real guide, restaurant or chef.
- Dining (`src/world/comet/`): four kinds of table, drinks without alcohol, bread cart, three courses, sauce, smoke, chocolate shell, photo, a gift. 15 coins, free with too few coins, in Free Play and for the head chef. Friends come along. A piano to play, a party for each star, 9 evening pieces.
- Head chef (`src/world/chef/`): signature dishes she plates herself (`src/game/menu.ts`, at most 12, served to guests), 16 tickets with 13 kinds of step, five special evenings, a trainee, jacket and hat. After a table that earns a star, "New star" leads to the party.
- Weak: never tried on a real phone, sounds never heard; with a friend along the dining room reaches 241k triangles and 85 draws, close to the limit; evening clothes are existing cuts in new fabrics; people look simple up close.

## The dance club
- Prism, a glass dome in the sea by the pier: map, Beach, "Dance club" (`club`), or over the bridge on the beach. Fame after 3, 8 and 16 sets, never lost, a party each time (`src/game/club.ts`, save field `sets`).
- Dancing (`src/world/club/`): several hundred people, 16 moves by button or swipe, taking turns, leading the room, live on the big screen, juice and slush bar (no alcohol), lounge, light wings. Friends come along. 12 club clothes, among them big headphones and sunglasses.
- DJ (`src/world/dj/`): headphones, glasses and outfit for the stage, two records to scratch and mix, Drop, pads, lights, eight records and a hidden one, crowd wishes, Encore or Finish, four special evenings, up to six tracks of her own that also play on record players at home. All music is made by our code.
- Lights never flash quickly: `src/game/clublight.ts` limits them, and 20 to 35 seconds of rendered frames were measured. The bar, the wings, the party and the page's own buttons were not measured.
- Weak: never tried on a real phone, sounds never heard (records, scratching and voices were only measured); people far from her are simple figures; tiles in the track maker are 38 to 43 px on small phones. Left out: costume night, making tracks at home.

## The university campus
- Maple Hill: map, Campus, or the arch beside the dorm downtown, or the dorm's own door. Doors to the library, Starlight House and the Old Hall. Years go by things studied, never lost, no marks (`src/game/campus.ts`, save field `uni`, `src/world/studied.ts`).
- Grounds (`src/world/campus/`): students, two professors, the orange cat Dean, frisbee, picnic riddles, leaf pile, snowballs, snowman, squirrels, coffee and waffles, photo, a fair with six clubs, bells with the real time.
- Library (`library`, and `stacks` behind a secret shelf): study hours by day or on a rainy night, picture books, rolling ladder, helping out, painted dome, planets.
- Starlight House (`sorority`): seven people, welcome week with one answer, yes. Her own room to decorate (`starlight`), movie night, bracelets, snack board, song, step dance, photo, formal. Nobody is ranked or turned down, no foreign letters, only star, heart and moon.
- Old Hall (`college`, `co-lecture`, `co-studio`, `co-lab`, `co-music`): six majors, twelve classes, her works on the wall, graduation with a diploma for home, then another major. 17 college clothes.
- Second round. Game day (`field`, `src/world/field/`): play, cheer, band, mascot, face paint, stands, snacks, half-time show, always close and waffles for both; team shirt after the first game. Noticeboard on the lawn (`src/ui/sheets/fd-notice.tsx`) starts each thing through `ask` in `src/world/sorority/ask.ts` and `src/world/library/ask.ts`.
- Borrowing (`src/game/loans.ts`, save field `loans`): up to four picture books at home, no dates; six new books, book club, shortbread. Bake sale for a cause and secret sister in Starlight House. Class works framed for home (save field `framed`), three different diplomas.
- `tools/college-play.cjs` plays every class to its end.
- Weak: never tried on a real phone, sounds never heard; with two friends graduation reaches 226k triangles on a wide screen, the field 221k, and one wide view of the field has 100 draws; reading in bed on an upright phone shows little of the friends.

## Next, in order
1. Polish found while playing: garden bubbles crowd her when all beds are ripe; soft toys from the claw are not kept; winter countryside is very white.
2. More and more current clothes: fashion is the other big thing for her.
3. Whatever a real phone shows: speed, sound, silent switch, anything hard to tap.
4. The public page is live: https://henryonpoint.github.io/sofashion/ (the owner said yes). It updates itself when the main branch changes.

## Decisions
- People are always human. No animal or creature characters; pets are only pets.
- Name: So Fashion, chosen by the owner. It is set in `src/config.ts`; the logo (fashion-magazine capitals with a pink sparkle, picked by the owner) is drawn by `tools/logo.py`, then `node tools/icons.cjs`. The save key keeps its old name so saves still open.
- Faces are painted onto the head, so makeup is easy to add.

- Body: long slim legs, a small knee and ankle, and a waist (`tools/doll.py`, then `tools/clothes.py`, both again with `FINE=1`, then `tools/clothes-thumbs.cjs`). Everything is sewn on a shorter figure and lengthened when it is written; `LONG` in `src/view/wear.ts` must match.
- Doors: pointing at or touching one shows where it goes. Walking into one opens it, the same as a tap (`walksIn` in `src/game/types.ts`, `doors` in `src/world/world.ts`). A door she has just come through waits until she steps away.
- Next place: both ends of the streets lead on (countryside, Garden Lane, Avenue, Downtown, beach, in that order), with an arrow sign (`src/game/ways.ts`).
- She may walk on the road (`road` in a place's data). Cars and the tram stop for her (`src/world/traffic.ts`).
- Touch screens have a small joystick, bottom left (`src/world/stick.ts`). Tapping still works. She walks at 2.65 m/s.
- Nothing indoors turns see-through any more. Outdoors only treetops do.
- Cafe shift: the choices look like buttons, taps count when the finger lifts, and choices made while a drink pours are kept.
- Pillows: a Pillows shelf with 25 pillows and 10 throws, all free, 8 colorways each. Tapped, they go to a sofa, bed or chair by themselves; dragged, they lie where they are dropped, also in front of each other. Plush toys, trays and books can be dragged onto seats too. They move, turn and stay with the sofa, also when it is swapped. Not done: throws lie folded and do not drape over a back; the cushions that belong to a sofa cannot be taken off; stools and poufs take no pillow by themselves.
- Subway: every stop has stairs down, also the park and the beach. She can walk down them or tap.
- Walls start with plain paint: 68 colors in `src/data/paints.json`. New ones go at the end of the paint colors in `surfaces.json`, because saves keep the number.

## Next
- Clothes: 178 pieces, and she can design her own (shape, 26 fabrics, two colors, a picture). Rocker, chic, preppy, elegant, boho and ballet collections are in `tools/clothes_styles.py`. The newer shapes load while she plays, not in the first download.

## Known problems
- Not tried on a real phone. Speed on a real phone is unmeasured.
- Music and sounds were measured but never heard. The full subway ride, dance floor and showroom were not replayed after the last merge.
- The hairstyle buttons still show the yellow hoodie. The private link needs the internet; offline play works on the normal build.

## Look (owner's direction)

- She must match the sample picture the owner sent (girl in a yellow hoodie with two braids): about 3 heads tall, wide round face with full cheeks and a soft broad chin that has no point, medium eyes set apart with the irises turned slightly in, tiny button nose, wide curved smile, thick soft brows, rosy cheeks, big smooth hair locks behind the ears. Lips: flat coral upper lip, full soft lower lip, teeth only in the middle, dark corners. Warm brown shade from lash to brow. Rosy ball nose with soft nostrils. Never show white above the iris: the upper lid always covers its top, in every eye shape and size. Edges softly airbrushed, eye reflection soft, nose only lightly pink. Hair is slim overlapping locks with fine strands, never big flat pieces; braids and tails hang by their own weight over the shoulders (the owner asked for this; the picture has them swinging out). Profile: domed forehead, dip at the bridge, short turned-up nose, full low cheeks, lips in front of a small round chin (never a slope from lips to neck). Face details: a faint fold above the eye and a soft lower lid, three fine lashes, a small smile with dimples, wide soft blush, strands framing the face. Measure against that picture side by side before changing her; taller, slimmer versions were rejected as unnatural. An outlined, flat-shaded anime version was tried and rejected as much worse: do not go back to it.
- Show a picture before any big change of style.
- The same goes for everything still to come (logo, clothes, homes, town): stylish and cute, not little-kid.

## Homes and decorating (the big thing for her)
- About 800 pieces in 21 styles, in three groups: Magazine (quiet luxury, Paris, mid-century, coastal, barefoot beach, New York loft, modern country, art deco), Right now (soft modern, cherry, seventies, palazzo, thrifted) and Playful (the eight older ones). Every style has ready-made looks for each kind of room.
- Every changeable part of a piece can get another color, material or print. Walls, floors and curtains too. Pieces snap edge to edge. A look can be tried on, for the whole room or only the colors.
- Homes: one-bedroom apartment and dorm room with a university outside its window (both hers from the start), loft (150), cottage (250), penthouse (400), beach house (400), New York loft (500), bungalow with pool (600), family house with kids' rooms and a holiday dining room (800). The last two are on Garden Lane. A bar at the bottom jumps between rooms.
- Seven more homes (`tools/homes_more.py`), 16 in all: greenhouse (60), Tokyo flat (110), houseboat (180), cabin in the snow (300), Paris apartment (450), brownstone with a window seat (550), villa with a courtyard pool (700). The homes chooser has City, Water and Country.
- A home she already has keeps its furniture: `src/data/rooms-before.json` holds the older rooms and is never changed.
- Every home has its own bathroom (`tools/homes_baths.py`): tiny in the dorm and city flats, luxurious in the five big homes. Seven homes have a walk-in closet that opens her wardrobe. Weak: the clothes hanging there are furniture, not the ones she owns; holidays add little to closets.
- An update while the game is open no longer breaks it: the offline store keeps the version before (`vite.config.ts`), missing parts are tried again and then the game opens afresh (`src/load.ts`), and trouble in one panel stays in that panel (`src/ui/Safe.tsx`).
- 34 posters (`tools/posters/`): Italian and French travel, 70s rock with made-up bands, and more; each in five frames, tape or clips. One sheet, fetched only when a poster is on show.
- 417 garments, 262 free. The newest 239 are in `tools/clothes_new_tops.py`, `clothes_new_legs.py` and `clothes_new_extras.py`, with eight new fabrics (Fair Isle, houndstooth, paisley, zebra, big flowers, velvet, brush strokes, metallic). Headbands and clips show in every hairstyle. Weak: heels look low because her foot stays flat; very bulky shoes push through long trousers; bags under the arm hardly show from the front; older bag straps sink into the shoulder.
- A Clothes button is on every screen, indoors and out. It shows everything there is, hers first; the rest can be tried on and bought there.
- One world on every device with a secret code (`src/sync.ts`, `src/game/cloud.ts`, `storage/`), kept scrambled and without names in the owner's own Firebase project. Newest wins; when two devices were changed apart she picks, and the other is set aside. Not tried on real phones.
- One-tap holidays lay a holiday over a room and pack it away exactly (`src/game/holidays.ts`).
- On upright phones a room fills the height and the view follows her (`src/view/frame.ts`).
- Data is written by tools: `kit*.py`, `magazine.py`, `now*.py`, `dream*.py`, `homes_dream.py`, `holidays.py`, `fest_*.py`. The rules are in `docs/WORLD.md`. After adding pieces run `tools/item-thumbs.cjs` (and with `looks=1`).
- Weak: on a phone wide rooms show only a part at a time; a few pieces have fixed small colors; the finish of rounded headboards shows specks with bold prints.

- Cottage (250 coins, its door is in the countryside): bedroom, living room with a kitchen, and a garden with six beds. What she plants is ready the next time she comes.
- Starter looks suit the room: no beds in living rooms, no sofas in bedrooms, and the ways through always stay open. The first apartment is one room and keeps everything.
- Countryside, by map or by bus from the park: barn, cow, sheep, goat, hens, ducks, pond (ice in winter), a mill and fields that change with the season. Farm stand job: pick what is ripe, then fill four baskets from pictures (21 coins and a star).
- Views behind balconies move gently; string lights and lanterns glow at night.
- Guys around town: nine neighbours (Milo, Kofi, Hugo, Teo, Anders and Sol redrawn, Luca, Kenji and Jonah new) with their own figure, seven haircuts, beards, outfits by season and portraits. About half the café and farm stand customers and one office colleague are guys too. The creator is unchanged.
- Shirts no longer poke through open jackets, on anyone (`room` and `tuck` in `src/view/wear.ts`).

## Flicker
- Lamps: only six lamps can shine at a time. They now fade in and out as she walks (`lamps` in `src/world/world.ts`); before, shop lights snapped on and off.
- Surfaces in the same spot: every part of a place is grown by a hair (at most 4 mm, `hair` in `src/view/shapes.ts`), so the later part is always in front. The near end of the camera moves with its distance.
- Tested in `tests/flicker.test.ts` and by drawing the same moment with different depth ranges in every place. Not tried on a real phone.

## Furniture pictures that did not match (fixed)
After an update the offline worker still served the old picture sheets while the new list was already in use, so a tap brought another piece than the one shown. Sheets now carry their content in their file name once built (`PICS` in `vite.config.ts`, `picUrl()` in `src/view/pics.ts`). The row of recent things keeps its order while she taps in it.

## The rest of the Lantern Bay wardrobe
40 more pieces, live with 618 in all. Traditional (`tools/clothes_asia.py`): hanbok for men, durumagi, blossom hanbok, gat, haori, hanten, hakama, furisode, ruqun, horse-face skirt, changshan, velvet qipao, raj jacket, chong kraben, silk blouse, fisherman trousers, kebaya, batik sarong and shirt. Street clothes and small things (`tools/clothes_bay.py`). Friends can wear the men's outfits in the dress house.
Left out: Korean winter cap (looked like a helmet), lined cloak, beret and cap (there are several). Weak: long sleeves look narrow with arms raised; fan and pouch tip with raised arms. `public/doll` is at 22.8 of 23 MB, so more clothes need smaller files first.

## Lantern Bay
- Fourth tab on the map, a flight away: a made-up bay with ideas from Hong Kong, Shanghai, Tokyo, Seoul, Bangkok and Singapore. Its scripts are a separate small download, kept for offline after the first flight. Code in `src/world/asia/`, places `as-*`, generators `tools/as_*.py`.
- City: Neon crossing (crowd crossing, dance crew, big screens; Beauty lab, Claw arcade, Dress house), Night market (stalls, her own stall, Noodle bar with hand-pulled noodles), Harbor (light show, ferry, garden towers).
- Countryside: Green island (kites, grill, tide pools, pink dolphins), Garden valley (raked gravel, koi, tea house, hot springs), Mountains (cable car, pandas, glass bridge, ink painting).
- Two homes: Harbor apartment (500) and Garden house (650), 59 pieces of furniture, two looks.
- 32 clothes (style "Lantern"), five neighbors, eight recipes, four pieces of music. A kimono, yukata and hanbok always close left over right.
- Nothing is a costume joke, no sacred things as toys, signs hold only real words, the claw always wins by the third try, hot springs only in swimsuit or robe.
- Weak: no hanbok or Thai dress for men; the sash comes in the color of the kimono; on upright phones friends are partly cut off at the claw machine; the garden of the Garden house does not change with the seasons. Music was never heard by ear, nothing was tried on a real phone.

## Montana
- Fifth tab on the map, a flight away: Big Sky and Yellowstone. Its scripts are a separate small download (0.24 MB), kept for offline after the first flight. Code in `src/world/montana/`, places `mt-*`, generators `tools/mt_*.py`. Shared scenery (peaks, pines, aspens, snow, stars) is `src/world/montana/nature.ts`, people `folk.ts`.
- Lone Peak: chairlift, skis or board with gates and jumps, torch run, tubing, s'mores, cocoa; zip line and flowers outside winter; elk through the glasses.
- Big Sky village: bakery, ice rink (market and music lawn when it is warm), sleigh or wagon, boot shop. The Montana passport there collects 20 stamps, one for each adventure (`store.once('mt:…')`), with four gifts.
- River ranch: rafting, catch-and-release fishing, calves, hens and dog, campfire supper, barn dance, star pictures, and a trail ride (`mt-ride`).
- Yellowstone: the great geyser, rainbow spring from above, mud pots that play notes, ranger book and badge; Bison valley with a safari bus or snowcoach, long lens, scope, a 12-page wildlife album with one true fact each (`src/game/wild.ts`), a waterfall and a picnic.
- Mountain house (700): eight rooms, wall of windows, tall stone fireplace that every look keeps (`hearth` on the room), bunk room, hot tub for three on the deck; 46 pieces and two looks (`tools/mt_items.py`, `mt_looks.py`).
- Rules kept: boardwalks only, wild animals from far away, never fed; no hunting, no trophies; helmets and life vests; no Native patterns or costumes; no real brands.
- A second quick tap on something no longer makes her walk away from it (`usedAt` in `src/world/world.ts`).
- Weak: no new clothes (`public/doll` is full), hat shapes are three hats we had, snow spray is faint, the ranch supper uses the usual kitchen counter. Not tried on a real phone, nothing heard by ear.
