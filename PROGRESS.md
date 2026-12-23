# Progress

## Now: the character design is being redone
Feedback on the first version: way off. She needs to look much more stylized and attractive. Waiting for sample pictures before redrawing. The first version is kept here only for its working parts (closet, saving, colours). Nothing has been published.

## Done
- One fully styleable person, drawn in code: 10 skin tones, 24 hairstyles, 16 hair colours (some two-tone), 6 eye shapes, 8 eye colours, lashes, eyeshadow, lips, blush, stickers and nails.
- Clothes: 11 tops and dresses, 7 skirts and trousers, 5 coats, 8 pairs of shoes, 4 kinds of socks, 6 bags, 6 glasses, 11 hats and bows, 5 pieces of jewellery. Most have 12 colourways; tops and bottoms also take 8 patterns.
- The dressing room: phone upright, phone sideways and desktop layouts, undo and redo, surprise outfit, sounds with a switch, automatic saving, works offline.
- Rules and data for decorating are written but **not connected or tested yet**: placing, stacking, undo, walking around furniture (`src/game`), and 75 pieces of furniture (`src/data/items-*.json`).

## Next, in order
1. A new character design, approved from pictures before anything else is built.
2. The first apartment: decorating, four styles, day and night, unpacking boxes. Four styles first: Pastel, Modern, Boho, Retro. The others arrive with the homes they suit.
3. More people (friends and family), saved outfits, a cat and a dog.
4. Downtown to walk around: street, coffee shop, clothes shop, and the **hair and beauty salon** (hair, makeup, lashes, nails) moved forward from phase 5.
5. Then the original order: work and moving up, penthouse and shops, countryside, beach.
- **Seasons** come forward too: coats and snow in winter, the beach in summer.

## Decisions
- People are always human. No animal or creature characters; pets are only pets.
- Name: Shoebox City (tiny flats and shoes). Others considered: Rent & Ribbons, Ribbon Street, Uptown Sweet, Keys & Bows. Change it in `src/config.ts`.
- Faces are painted onto the head, so makeup is easy to add. Hair, clothes and furniture are lists of simple shapes in JSON.
- The first page load is under 300 KB.

## Known problems
- Not tried on a real phone. Speed on a real phone is unmeasured.
- Very long hair passes through thick coats and backpacks. Tall hairstyles can poke through hats.
- Moving a save by file is not built yet.

## Character redesign (waiting for approval)
- The new girl is sculpted by `tools/sculpt.py` and viewed at `dev/girl/`. Run the script first: its output is not stored in the repository.
- She is a still figure only: not in the game yet, not animated, and far too detailed for a phone (about 500,000 triangles). She must be slimmed down before use.
