import type { Side } from '../../audio/club';
import { recordOf } from '../../audio/club-mix';
import type { Track } from '../../audio/club-synth';
import { MEOW, TRACKS } from '../../audio/club-tracks';
import { MAX_MIXES } from '../../game/mixes';
import { store } from '../../store';
import type { World } from '../world';
import { cover } from './covers';
import { button, copy, el, pic } from './desk';
import { openMaker } from './maker';
import { lookOf } from './mine';
import type { ClubSound } from './sound';

/** The crate: a row of big covers to flick through, her own first. Right at the back somebody hid one more. */
export function crateSheet(w: World, snd: ClubSound, side: Side, pick: (t: Track | null) => void): HTMLElement {
  const sheet = el('dj-sheet'); const draw = (): void => {
    const head = el('dj-head', `<span class="dj-name"><i style="width:36px;height:36px">${pic('x-dj-crate')}</i><span>Records</span></span>`); head.append(button('dj-o', pic('x-dj-x'), 'Close', () => pick(null))); const row = el('dj-crate'); const on = snd.club.decks[side].track?.id;
    const add = (html: HTMLElement | string, name: string, tap: () => void, extra?: HTMLElement): HTMLElement => { const box = document.createElement('div'); const b = button('dj-c', typeof html === 'string' ? html : '', name, tap); if (typeof html !== 'string') b.append(html); b.append(el('', name, 'span')); box.append(b); if (extra) box.append(extra); row.append(box); return box; };
    const make = (m = null as Parameters<typeof openMaker>[2]): void => { sheet.hidden = true; openMaker(w, { club: snd.club, side: snd.club.front, begin: () => snd.hands(false) }, m, () => { sheet.hidden = false; draw(); }); }; const mixes = store.get().mixes;
    if (mixes.length < MAX_MIXES) add(`<b>${pic('x-dj-grid')}</b>`, 'Make a track', () => make()); for (const m of mixes) { const t = recordOf(m); add(copy(cover(t, lookOf(m.id))), t.name, () => pick(t), button('dj-edit', pic('x-dj-grid'), `Change ${t.name}`, () => make(m))).classList.toggle('now', m.id === on); }
    for (const t of TRACKS) add(copy(cover(t)), t.name, () => pick(t)).classList.toggle('now', t.id === on); add(copy(cover(MEOW)), MEOW.name, () => pick(MEOW)).classList.toggle('now', on === MEOW.id); sheet.replaceChildren(head, row);
  }; draw(); return sheet;
}
