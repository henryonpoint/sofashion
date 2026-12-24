# Online storage for secret codes

A world with a secret code is kept in Firestore, in a free Firebase project that belongs to the owner of the game.

- `firestore.rules` is the whole of the security: paste it under Firestore Database → Rules and press Publish. Anyone may read or write one world if they know its address; nobody can list or delete worlds.
- The address and the key both come from the code, on the device (`src/game/cloud.ts`). What is stored is scrambled, and has no names in it.
- Put the project ID in `CLOUD_PROJECT` in `src/config.ts`. While it is empty the game does not mention codes at all.
- To try it on a computer: run the Firestore emulator with these rules and start the game with `VITE_CLOUD_PROJECT=demo-test VITE_CLOUD_HOST=http://127.0.0.1:8787`.
