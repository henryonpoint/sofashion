# How the world is put together

Read this first, then the files it names. Keep it current when you change something it describes.

## Rules for everyone
- **Never write the owner's or the player's real name** (the original brief contains it) in code, data, comments, commits or pictures. No personal details, tracking, links, ads, chat or accounts.
- Suitable from age 10, aimed at a college-age player: stylish, witty, cute. Not babyish. Original only: no brands, no known characters. People are people; pets are pets. Swimwear and party clothes stay modest.
- **Nothing fake.** Every button, door and floating picture works. If something is not finished, leave it out. No failing, no timers that punish, nothing lost.
- No reading needed: pictures and movement first, words two or three at most, plain American English, sentence case.
- Everything is reachable with one thumb: buttons at least 44 px. It must work at 390×844, 360×640, 844×390 and 1280×720.
- Speed on a phone: under 150 draws per place (aim for 60), under 250k triangles, no real shadows, no after-effects, at most 6 lamps lit. Leaving a place must free everything it made.
- Places, items, people, clothes are data (JSON). Rules live in `src/game` and never import three.js, React or the page.
- TypeScript strict. Short plain comments. No new packages. All art and sound made in code; anything borrowed must be CC0 and listed in `ASSETS.md`.

## Pieces
| File | What it does |
|---|---|
| `src/game/types.ts` | Data shapes. `Part` (one rounded shape), `ItemDef` (furniture), `PlaceDef`, `PropDef`, `TapDef` |
| `src/data/places/<id>.json` | One place. Found by itself, loaded when visited. File name = id |
| `src/places/<id>.ts` | Optional code for that place: `const code: PlaceCode = (w, p) => { p.on('brew', …); p.each(…); p.leave(…) }; export default code` |
| `src/data/items-*.json` | Item library, joined together (`ITEMS`). Use `{"use":"item-id"}` in a place |
| `src/data/people/<id>.json` | One neighbour: look, clothes by rule, funny habit, chats |
| `src/data/whereabouts.json` | Where each neighbour can be, by time and season. `body` takes over someone the place's code adds (the barista is Milo) |
| `src/data/favours.json`, `wishes.json`, `secrets.json`, `bits.json` | Favors in steps, the pool of daily wishes, secrets, and small things to hold or find. A place's own `fx.secret('<name>')` shows up in the phone by itself; add it to `secrets.json` too, so its outline shows before it is found (a test checks) |
| `src/world/life.ts` | Owns everything alive: `neighbours.ts` (habits), chats, `errands.ts` (favors), `secrets.ts`, `welcome.ts`. Its screen parts are in `src/ui/LifeUI.tsx` and `Camera.tsx` |
| `src/world/lod.ts` | Neighbours are drawn with about half the triangles until she chats with them or takes a photo |
| `src/game/friends.ts` | The rules for all of that, tested in `tests/people.test.ts` |
| `src/ui/sheets/<name>.tsx` | A panel: default export `({ w, close, props }: SheetProps)`. Open with `w.sheet('name', props)` or `"act":"sheet:name"`. Use `<h2>` then `<div className="opts">`; `.grid`, `.dots`, `.subs`, `.done`, `.soft`, `.switch` are styled |
| `src/ui/sheets/<name>.css` | Its own styles, imported by it, every selector starting with its own class |
| `src/ui/art/*.ts` | Pictures by name (inside of a 32×32 SVG, flat colours, no outlines). Add your own file; do not reuse a name |
| `src/world/world.ts` | The engine: travel (`w.go('cafe')`, `w.go('street.cafe')`), taps, camera (`w.focus`), touches (`w.grab`), bubbles (`w.say(person, ['heart','coin'])`), `w.add(person)`, `w.extraLamps`, `w.blink(f)` (curtain shut, do `f`, open) |
| `src/world/person.ts` | Someone in the world: `go(grid, [x,z], then)`, `sit`, `act('wave')`, `face` |
| `src/view/doll.ts` | The body people are drawn with, and the list of poses |
| `public/doll/`, `public/doll/fine/` | Her body and clothes for walking around, and the same shapes in detail for the creator, salon and photos. Made by `tools/doll.py` and `tools/clothes.py`; run both again with `FINE=1` after any change, then `node tools/clothes-thumbs.cjs` |
| `src/view/build.ts` | Turns a place file into a few merged meshes; `buildProp()` makes one separate object |
| `src/world/fx.ts` | `new Fx(w, p)`: bursts of bits, `hold` a treat, `jump`, `secret(id, at)` for hidden things that pay once |
| `src/world/sky.ts`, `src/view/sea.ts` | The sky outdoors (sun, moon, stars, clouds) and the sea with its moving waterline |
| `src/world/stairs.ts`, `src/game/subway.ts` | Subway stairs for any outdoor place: `subwayStairs(w, p, at, stop)`; the stops and the ride. `takeaway.parts` is what she carries out of a shop |
| `src/world/cast.ts` | `const join = cast(w, p)`: shopkeepers and guests in one line each |
| `src/view/cake.ts`, `src/view/forsale.ts`, `src/ui/Thumb.tsx` | Her cake as parts; furniture with a price; small pictures of furniture and clothes |
| `tools/town.py` | Writes `items-street.json` and the street, park, beach, avenue, subway, bakery, arcade, furniture and office files, and `plush.json`. **Change the `tools/town_*.py` files and run it; do not edit those JSON files by hand** |
| `src/world/house.ts` | A whole home: `makeHouse(w, p, [{ def, name, icon }], { out, vista })` (see `src/places/loft.ts`). It makes the rooms, the way between them, the door, curtains, buttons and the moving-in party. List rooms from left to right; a name is needed, an icon only when the one for the room's kind does not fit. A room without `gaps` towards its neighbor is closed off and reached by a door: `inner: [{ x, w, h, to }]` in the back wall of both rooms, each naming the other. The floor plan buttons go to any room. Only rooms near the camera are drawn |
| `src/world/pool.ts` | A pool to float in: `pool(w, p, house)` for the tap `pool`, used by the beach house and the bungalow. Lanterns float in it at sunset and at night |
| `src/view/frame.ts` | How a room fills an upright phone between the buttons. Homes do this by themselves (`w.fill`); a place's `view` is for wide screens |
| `src/world/decorate.ts` | One decorated room inside a home. Rooms stand side by side along x; `at` in the room file is the middle of each, `gaps` are the openings, `open` makes a balcony or terrace, `clear` keeps floor free (`wet` for a pool), `sees` is the view (street, city, sea, country or garden: trees, hedge, flower border and neighboring roofs), `kind` (`living` or `bed`) tells ready-made looks what does not belong there. Each room is saved under its own id |
| `src/game/homes.ts`, `src/ui/sheets/homes.tsx` | Which homes there are, what they cost and which are hers; the chooser |
| `src/data/rooms-before.json` | First furniture and boxes of the homes from before they were furnished anew. Where she had moved in already, `asBefore` in `homes.ts` keeps using it, so nothing changes in a home she lives in. The two free homes have no buying moment, so a new game starts with `new:home` and `new:dorm` done. Version 5 of the save turned the one-room home of older saves into the dorm room, with everything in it: `moved:dorm` keeps the first pink room (`dorm`), with `cozy:dorm` the cream one that followed (`dorm-cozy`). The apartment is then a gift, with a small party on the first visit |
| `tools/homes.py` | Writes the bigger homes: rooms, first furniture, boxes and the outside of the building. `layout` places rooms side by side (`None` is a closed wall), `run` puts kitchen units edge to edge, `onto` and `hung` put things on things and walls, `bathroom` and `powder_room` make those rooms; it prints `!!` when something on a wall is in the way. The beach house seen from the beach is `tools/town_beachhouse.py`, the cottage from outside is in `tools/town_country.py` |
| `src/view/vista.ts` | The painted city, sea or fields behind balconies and in windows. Behind a balcony the clouds drift, the sea shimmers and windows go on and off, all in one small shader |
| `src/game/farm.ts` | What grows in each season, the farm stand's baskets, and the cottage garden (`garden` in the save: planted on one visit, ready on the next). No three, no React |
| `src/places/country.ts`, `tools/town_country.py` | The countryside: animals, pond, fields in four seasons and the farm stand job (`src/ui/sheets/farm.tsx`) |
| `src/places/neighborhood.ts`, `tools/town_neighborhood.py` | Garden Lane: six houses, the green and the coffee cart. The bungalow and the family house are for sale (`enter`): the door opens the homes chooser, or goes in once it is hers. While a home is missing from `HOMES`, a neighbor answers its door instead |
| `src/view/animals.ts` | Farm animals: `makeAnimal(kind, size)` gives a body with a moving head |
| `src/data/rooms/<id>.json`, `looks.json`, `looks-outdoor.json`, `surfaces.json` | Room size, first furniture and moving boxes; the eight starter looks; wallpaper, floors, windows, curtains, doors, ceiling light |
| `src/world/reactions.ts` | What each piece of furniture does when tapped (`tap` in the item) |
| `src/view/furniture.ts`, `shell.ts`, `openings.ts`, `puffs.ts` | Drawing furniture in shared meshes, the room around it, dust and confetti |
| `tools/item-thumbs.cjs` | Run again after adding or changing furniture: writes `public/items.webp`, `items-2.webp`, … (sorted by shelf, so a phone loads only the sheets it shows) and `src/data/item-thumbs.json`. `looks=1` after changing a starter look: photographs every look in every kind of room (`kind=bed,bath` for some) into `public/looks-<kind>.webp` and `src/data/look-thumbs.json`; under 700 KB together. Allow ten minutes for all kinds on a busy machine |
| `tools/posters/*.cjs`, `tools/posters.cjs`, `tools/posters-items.cjs` | The posters, all on one sheet: `public/posters.webp` and `src/data/posters.json`, then `items-posters.json` and `colors-posters.json`. Draw with `poster(id, name, …)`, on a sheet of 700 x 1000 or 1000 x 700, and look at it large: `node tools/posters.cjs look=out.png ids=roma,paris`. Lettering needs the open fonts named in `ASSETS.md` in a folder outside the project (`FONTS=<folder>`, with `opentype.js` next to them). `hung` in an item says how each color hangs (frame, tape, clip), `only` in a part when it is there. `src/view/posters.ts` fetches the sheet when a poster comes into view and frees it when she leaves the place |
| `tools/town_tower.py`, `tools/town_work.py` | The fashion tower on the street, and everything inside it: `lobby`, `studio`, `cubicle`, `office`, `corner`. Also run by `town.py`; do not edit those JSON files by hand |
| `tools/town_hall.py` | The residence hall past the park gate, with the door to the dorm room. Run by `town.py` as part of the street |
| `src/game/work.ts` | Rules for work: stars needed for each desk, pay, floors. `FLOORS` and `STORIES` must agree with `FLOOR_Y` in `town_work.py` (a test checks) |
| `src/world/lift.ts`, `office.ts`, `covers.ts`, `jobs.ts`, `crew.ts` | Elevator trips between places, what her desks share, pictures of her covers in frames, finishing a job and moving up, colleagues (`src/data/crew.json`) |
| `src/view/cutout.ts`, `cover.ts`, `fabric.ts` | A real picture of someone with nothing behind them, magazine covers, repeating fabric tiles |
| `src/view/material.ts` | Shared look and light. `setLight` for time of day |
| `src/view/patterns.ts` | Repeating patterns for walls, floors, pavement |
| `src/store.ts`, `src/game/save.ts` | The save. Add fields only with a safe default in `openSave`; never break old saves. Money: `store.earn(coins, stars)`, `store.buy(id, price)`, `store.has(id, price)`; one-time things: `store.once(id)`, `store.did(id)` |
| `src/audio/sfx.ts` | Sounds: tap pop sparkle shuffle giggle coin star door drop pick nope ding splash steam coffee snip dryer snap meow mew woof purr munch brush bubbles water shake whoosh camera zip applause undo, and `step(ground)`. Levels are evened out in `TRIM`; measure with `dev/sound.html` |
| `src/audio/music.ts` | Music made on the device, one mood per place, chosen from the place's id (`moodFor`). `music.tune(0-5)` for a record player or jukebox, `null` to stop it (it also stops when she leaves), `music.duck(secs)` to step back for a show |
| `src/world/pet.ts` | `w.pets`: her cats and dogs follow her. In rooms whose id starts with `home` all of them potter and nap. A place can add its own: `w.pets.add(pet, [x, z])`, `w.pets.potter(a, zone)` each frame, `w.pets.onTap`. Set `w.pets.hold = true` to keep them still |
| `src/world/groom.ts` | Bath time, used by the pet shop |
| `tools/pets.py` | Sculpts `public/pets/*.bin`. Look at them with `dev/pets.html` |

## Measurements
Metres. +x right, +z towards the player, y up. A person is 1.6 m tall. Doors are 1 × 2.1. Seats about 0.46 high, tables 0.75, counters 0.95. Rooms: middle of the floor at 0,0; the front is open. A street runs along x with buildings behind it (negative z).

Part shapes: read `base()` in `src/view/shapes.ts`. `p` is the bottom-centre of solids. Special group names (`"g"`): `glow` (always bright), `pane` (window: sky by day, lamplight at night), `glass` (see-through), `water`. More groups: `brick` (brick pattern), `neon` (lit only at night), `halo` (soft light added at night, shape `halo`), `sway` (leaves and flags in the breeze). Colour names that follow the seasons: grass grass2 tree tree2 blossom path roof hedge ledge walk kerb road sand. `n` = number of sides on round shapes (small things need few); a box with `"r": 0` has sharp edges and is cheapest. Season-only props: `"season":["winter"]`.

Merged props cost almost nothing; a prop with `id` or `anim` is separate (one draw per group), so use those sparingly. Repeat with `many`.

Outdoors (`"kind":"street"`): in winter snow settles by itself on everything facing up. `ground` pieces can be a box `r`, a smooth outline `pts`, or a ribbon `pts` + `w`; they can be `water` or belong to a `season`. `sky` sets the haze `[start, length, strength]`, where the `horizon` lies (z) and where the `sun` sits. `view.portrait` replaces view settings on an upright phone. `p.ground((x, z) => height)` gives hills, bridges and decks to walk on; `me.gait` changes how she moves (skating). Faces that point away from the camera are left out of merged props, so never turn the camera (`yaw`) far round outdoors.

## Look
Chunky rounded shapes, flat cheerful colours, soft painted shadows, no outlines, nothing grey or empty. Layer it: big shapes, then trim, then small things that tell a story. Two or three main colours per place plus one bright accent. Compare with `src/data/items-pastel.json` for the level of detail. Avoid large flat blank walls and floating or intersecting objects.

## Homes and decorating: the big thing
She loves fashion and decorating most. She wants a cozy apartment, a country house, a beach house and a fancy bungalow in a nice neighborhood, with a big living room, dining room, kitchen, bedroom, master bathroom and powder room in the bigger ones; many different aesthetics; and the pleasure of moving furniture around. **Two worlds of taste:** grown-up rooms that look like a page in an interiors magazine, and rooms a stylish twenty-something would post today. Not childish: no faces on furniture, no hearts, no toy proportions in the new styles. Slim legs, real proportions, layered textiles, stone, wood grain, brass, chrome, generous negative space, art at eye level.

- **Styles** are in `src/game/styles.ts`, in three groups: `magazine` (quiet, paris, midcentury, coastal, farmhouse, deco), `now` (soft, cherry, seventies, palazzo, thrifted) and `play` (the first eight).
- **Room kinds**: living, dining, kitchen, bed, bath, powder; none means a studio (her dorm room, 5.4 × 4.8). Typical sizes: living 6.4–8 × 5.2–5.6, dining and kitchen 4.6 × 5.2, bed 4.6–5 × 5.2, bath 4.2 × 5.2, powder 2.6 × 4. `w` is along x, `d` along z, walls 2.9–3.6 high.
- **Three dream homes the owner asked for by name.** *New York loft*: giant steel-framed windows from floor to a double-height ceiling, skyline, brick, wide old boards. *Family house*: beautiful upscale residential on the lane, with kids' rooms and a dining room made to be decorated for the holidays. *Beach house*: arched openings and niches in light wood, big fluffy sofas, bleached cool palette. Everything in them can still be changed. Dreamy: soft light, sheer curtains moving, sun on the floor.
- **Bones of a house** (`arch` in a room, `Arch` in types.ts, drawn by `src/view/architecture.ts`; the rooms of the three dream homes come from `tools/homes_dream.py`): `round` openings with a `casing`, `beams`, a `duct`, wall `panel`s tinted by the chosen wall, a `crown`, more `windows` on side walls, `panes` between rooms, `hang` (lamps hang at that height on long cords). `stairs: 'up' | 'down'` on an `inner` door draws steps behind a round opening. Sun falls through the chosen window style onto the floor. She can still change walls, floor, windows, curtains and doors.
- **Soft shapes**: `puff` (stuffed cushion; `tip: 1` stands on its edge), `arch` (round-topped board; a fourth size makes a frame) and `drape` (hanging cloth) are in `src/view/soft.ts`. The dream collection (`dune-*`, `loft-*`, `nook-*`) is made by `tools/dream.py`.
- **Kids** is a room kind too (`kids`): grown-up taste for a child's room. Styles `bleached` and `loft` belong to the beach house and the New York loft.
- **Holidays** (`src/game/holidays.ts`): decorations laid over a room without touching its furniture, and packed away again.
- **A look** is `src/data/looks/<style>.json`: `{ "style", "surfaces", "things": [], "rooms": { "studio" | kind: { "surfaces"?, "things": [...] } } }`. Positions are for a room 5.4 × 4.8 and slide to the walls in bigger ones (see `buildLook`). For the first eight styles the file only adds `rooms` for the kinds that looks.json does not have (dining, kitchen, bath, powder). Things in looks must be free (no `price`).
- **What things are made of**: `"f"` on a part: `woodx` `woody` `woodz` (grain along that axis) `marble` `travertine` `boucle` `linen` `velvet` `cane` `metal` (brass, chrome) `gloss` (lacquer, ceramic) `leather` `tile` `fluted` `plush` `smoke`, and prints in cream over the color: `stripe` `gingham` `floral` `leopard` `checker` `dot` and others (see `FINISHES` in `src/game/restyle.ts`). Works on furniture only. This is what makes a piece look real; use it on nearly every part. Leave it off for plain paint, paper and leaves.
- **Files by collection**, all joined by themselves: `src/data/items-<name>.json`, `colors-<name>.json` (`{ "set": [["#a","#b","#c"], …] }`, at least 3 colorways, `cols` in an item names the set), `surfaces-<name>.json` (`{ "wall": [...], "floor": [...] }`), `src/view/patterns-<name>.ts` (default export, helpers in `src/view/pen.ts`; `fine: true` for thin lines). Generate items from a Python file in `tools/`, so they can be changed later.
- **Weight**: a thing 300–3500 triangles; small ones under 1200.
- Pictures for the tray are made once at the end by whoever merges, not in each branch.

### The decorating panel
- **Shelves come from the data** (`src/game/catalog.ts`): `shelfOf` reads category, size, place, seats and name, so a new thing finds its own shelf. Name things plainly (`…-sofa`, `…-chair`, `…-nightstand`, `…-desk`, `…-mirror`) and start the pieces of one collection alike (`paris-`): "Goes with" and "More like this" use that and the styles. A test fails when one part of a shelf gets 70 things. Names starting with `spa-`, `cook-`, `kit-` or `nook-` are for baths, kitchens and children, and are not suggested next to a sofa.
- **Restyle** (`src/game/restyle.ts`): she can change the color and material of every slot `a` to `d` of a thing, saved as `own` on the placed thing, and of walls, floor and curtains, saved as `own` on that surface. **A part with a fixed `#hex` cannot be restyled:** use slots for everything she would want to change. A colorway color may bring its own finish, such as `"#cda275/wood"`. Prints have a second color and three sizes; the shader draws them, so everything still merges and draw calls stay the same. Kitchen prints line up from one unit to the next.
- **Moving** (`src/game/placement.ts`, `glideFloor` and `glideWall`): snaps to walls, neighbours' edges and middles, and says which guide lines to show. Rugs may overlap and lie under anything. Keys: arrows move, R turns, D copies, Delete puts away, Ctrl+Z and Ctrl+Shift+Z.
- **Trying a look on** changes nothing in the save until she keeps it. One drag, one pass over the color picker and one look are each one step back.
- `w.sheet('roomphoto')` is the magazine photo of the room: it goes in the album and may be a cover, within their limits. `liked` and `recent` in the save are her hearts and the last things she used.

### Fitted pieces that everyone can count on (`tools/kit.py`, `items-kit.json`)
Kitchen units are 0.6 deep and 0.92 high with the same worktop line, so they join into one run: `kit-base` 0.6 wide, `kit-drawers` 0.6, `kit-wide` 1.2, `kit-sink` 0.9, `kit-cooktop` 0.6 (oven under), `kit-range` 0.9 (statement range), `kit-dishwasher` 0.6, `kit-corner` 0.6 × 0.6, `kit-tall` 0.6 × 2.2 pantry, `kit-fridge` 0.9 × 2.05, `kit-panel-fridge` 0.9, `kit-island` 1.8 × 0.9, `kit-island-small` 1.2 × 0.7, `kit-hood` (wall), `kit-upper` 0.6 and `kit-upper-wide` 1.2 (wall), `kit-shelf` 1.2 (wall), `kit-stool`.
Bath: `kit-vanity` 0.9, `kit-double-vanity` 1.6, `kit-pedestal` 0.55, `kit-wall-basin` 0.5, `kit-tub` 1.7 × 0.8 freestanding, `kit-shower` 1.1 × 0.9 glass walk-in, `kit-toilet`, `kit-bath-mirror` and `kit-round-mirror` (wall), `kit-towel-rail` (wall), `kit-towel-ladder`, `kit-bath-mat` (rug), `kit-stool-bath`, `kit-tray`.

## Checking your work
`npx vite --port $PORT --strictPort` then `PORT=$PORT node tools/shot.cjs out.png place=cafe view=phone time=night` (see the top of that file; `do=` runs code, `w` is the world and `store` the save). **Look at the pictures** and fix what looks wrong: day, sunset and night, phone and desktop. Then `npx tsc --noEmit && npx vitest run`. The tests in `tests/places.test.ts` catch dead doors and unreachable spots.

## Clothes
- `src/data/clothes.json` and every `src/data/clothes-<group>.json` (a plain list) are joined into `CLOTHES`. `cut` names the sewn shape when it is not the garment's own id, `fab` the fabric of its main cloth. So one shape gives many garments.
- Shapes: `tools/clothes.py`, `tools/clothes_tops.py` (tops, dresses, coats) and `tools/clothes_more.py` (bottoms, shoes, hats, glasses, bags, jewelry, clips). Each starts with `from clothes import *` and uses `@garment(id, layer)`. Run `python3 tools/clothes.py [id …]`, then the same with `FINE=1`. Both sets are needed.
- Fabrics are the list `P` in `tools/clothes.py`; the number is what the shader in `src/view/wear.ts` draws. New ones go at the end.
- `clothes-prints.json` is existing shapes in other fabrics. `bare: true` leaves off the small heart or star sewn on a shape. Trousers, shoes, bags and hats have their own layout of the pattern (`LAY` in `wear.ts`), so a print lies well on each.
- Every word in `styles` is in `WEAR_STYLES` (`src/game/closet.ts`), with its label, a picture `s-<style>` in `src/ui/art/wearstyles.ts` and the styles it mixes with. `surprise()` with a style builds a whole outfit in it.
- Her own designs (`src/game/design.ts`) are saved as `designs: [{ id: 'own:<n>', cut, fab, a, b, motif, name }]`, at most 40, shared by everyone she plays. `openSave` checks each one and `keepDesigns` puts them into `garment`, so they can be worn and looked up like anything else, but never into `CLOTHES`, so strangers and the shop do not have them. A new fabric also needs a line in `FABRICS` there. Change them only through `store.design`, `nameDesign` and `dropDesign`.
- `src/ui/Designer.tsx` is the sheet (`w.sheet('design')`, or the button in the wardrobe, the boutique and the creator). `src/view/wearpic.ts` draws pictures of designs, other colors and cloth while playing; they are kept in memory only.
- Then `node tools/clothes-thumbs.cjs <port>` for the small pictures.
- Look at her in the clothes: `PORT=<port> NODE_PATH=$(npm root -g) node tools/doll-shot.cjs out.png "[{wear:['plain-tee:1','cuffed-jeans'],turn:.4},…]" 240 400 8` (`pose`, `at`, `speed`, `turn`, `fine`).
