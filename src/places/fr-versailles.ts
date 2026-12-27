import { sfx } from '../audio/sfx';
import { behind } from '../game/homes';
import { store } from '../store';
import { gardens } from '../world/france/versailles';
import type { PlaceCode } from '../world/world';

/** What can be tapped: 'organ' (the eight fountains), 'maze', 'dial', 'rose', 'orange', 'music', 'swans', all set up in src/world/france/versailles, which only this place brings along. Her own door leads in once the wing is hers, and shows the homes before that. */
const code: PlaceCode = (w, p) => {
  gardens(w, p, (fx, at) => fx.secret('versailles-maze', at));
  p.on('go:versailles.door', () => { sfx.pop(); if (behind('fr-versailles.home', store.get()).length) void w.go('versailles.door'); else w.sheet('homes', { at: 'fr-versailles.home' }); });
};
export default code;
