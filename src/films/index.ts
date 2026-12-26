import dress from './dress';
import gem from './gem';
import ghost from './ghost';
import type { Film } from './kit';
import moon from './moon';
import rain from './rain';

/** Everything that is on at the movies, in the order of the posters. The names and prices are in src/game/cinema.ts. */
export const FILMS: Record<string, Film> = { rain, gem, moon, ghost, dress };
