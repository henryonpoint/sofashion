# Progress

## Character creator (the current opening screen)
- The design was approved, then the face was made rounder and fuller (the `soft` base shape in `src/view/girl.ts`). The game opens in the creator: face shape, skin, nose, freckles, eyes, brows, mouth, teeth, hair (12 styles, 4 textures, 4 bangs, 22 colors, second color), makeup, stickers, nails and outfit colors, with sliders, a surprise button, undo and redo. Then a name, then a page of saved people (up to 12).
- `src/data/creator.json` lists every choice and draws the whole menu. Saves store positions in its lists, so only add to the END of a list.
- `src/view/paint.ts` paints the face, `src/view/girl.ts` reshapes the head and draws her, `src/view/studio.ts` is the camera and movement.
- Shapes are made by `tools/body.py`, then `tools/hair.py` (needs Python with numpy, scipy, scikit-image, trimesh, embreex, fast-simplification). Button pictures: `npx vite --port 5199`, then `node tools/thumbs.cjs`.
- First download is about 2.3 MB. Hair styles (13 MB in all) load one at a time as they are chosen and are kept for offline play after that.
- Not done: she stands in one pose (no walking), one outfit in different colors, hair texture barely shows on braids and pixie, and nothing has been measured on a real phone.
- The world's base is in place (see `docs/WORLD.md`): walking, doors, camera, time of day, seasons, saving, map. Places are being built on it.
- Outdoors is built: Downtown, the park and the beach, each in four seasons and three times of day, with hidden surprises. Made by `tools/town.py`.
- Work is built: a fashion magazine in a tower Downtown with a glass elevator. Four activities (magazine cover, fabric, photo shoot, sample closet) earn work stars; 4 open her own office and 10 the corner office. Covers she makes are kept as small pictures and hang on her walls and on the tower.

## People and reasons to explore
- 16 neighbours with habits and picture chats, hearts, 14 favors, three wishes a day, 35 secrets, a phone (wishes, friends, favors, photos, secrets), photo mode with an album, coins that fly to the purse, and a wordless welcome.
- Not done: neighbours cannot be invited home, and gifts are coins and stars only.

## Next, in order
1. Clothes for the new character: more outfits, shoes, purses, sunglasses, winter coats, beachwear. Then walking.
2. The first apartment: decorating, four styles, day and night, unpacking boxes. Four styles first: Pastel, Modern, Boho, Retro. The others arrive with the homes they suit.
3. More people (friends and family), saved outfits, a cat and a dog.
4. Downtown to walk around: street, coffee shop, clothes shop, and the **hair and beauty salon** (hair, makeup, lashes, nails) moved forward from phase 5.
5. Then the original order: work and moving up, penthouse and shops, countryside, beach.
- **Seasons** come forward too: coats and snow in winter, the beach in summer.

## Decisions
- People are always human. No animal or creature characters; pets are only pets.
- Name: So Fashion, chosen by the owner. It is set in `src/config.ts`; the logo (fashion-magazine capitals with a pink sparkle, picked by the owner) is drawn by `tools/logo.py`, then `node tools/icons.cjs`. The save key keeps its old name so saves still open.
- Faces are painted onto the head, so makeup is easy to add.

## Known problems
- Not tried on a real phone. Speed on a real phone is unmeasured.
- Moving a save by file is not built yet.

## Look (owner's direction)

- She must match the sample picture the owner sent (girl in a yellow hoodie with two braids): about 3 heads tall, wide round face with full cheeks and a soft broad chin that has no point, medium eyes set apart with the irises turned slightly in, tiny button nose, wide curved smile, thick soft brows, rosy cheeks, big smooth hair locks behind the ears. Lips: flat coral upper lip, full soft lower lip, teeth only in the middle, dark corners. Warm brown shade from lash to brow. Rosy ball nose with soft nostrils. Never show white above the iris: the upper lid always covers its top, in every eye shape and size. Edges softly airbrushed, eye reflection soft, nose only lightly pink. Hair is slim overlapping locks with fine strands, never big flat pieces; braids and tails hang by their own weight over the shoulders (the owner asked for this; the picture has them swinging out). Profile: domed forehead, dip at the bridge, short turned-up nose, full low cheeks, lips in front of a small round chin (never a slope from lips to neck). Face details: a faint fold above the eye and a soft lower lid, three fine lashes, a small smile with dimples, wide soft blush, strands framing the face. Measure against that picture side by side before changing her; taller, slimmer versions were rejected as unnatural. An outlined, flat-shaded anime version was tried and rejected as much worse: do not go back to it.
- Show a picture before any big change of style.
- The same goes for everything still to come (logo, clothes, homes, town): stylish and cute, not little-kid.

- Home: first apartment with decorating, eight styles (about 190 things), starter looks, moving boxes, reactions.
- Bigger homes: the loft (150 coins: living room, bedroom, balcony), the penthouse (400: great room, bedroom, roof terrace with hot tub) and the beach house (400: bedroom, living room, deck with a pool to float in). All homes are kept; the door, the street and the round homes button open a chooser. Balconies and decks can be decorated, with 16 garden things and three outdoor looks.
- Cottage (250 coins, its door is in the countryside): bedroom, living room with a kitchen, and a garden with six beds. What she plants is ready the next time she comes.
- Starter looks suit the room: no beds in living rooms, no sofas in bedrooms, and the ways through always stay open. The first apartment is one room and keeps everything.
- Countryside, by map or by bus from the park: barn, cow, sheep, goat, hens, ducks, pond (ice in winter), a mill and fields that change with the season. Farm stand job: pick what is ripe, then fill four baskets from pictures (21 coins and a star).
- Views behind balconies move gently; string lights and lanterns glow at night.
