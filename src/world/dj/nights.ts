import type { Shout } from '../../audio/club-synth';
import { sfx } from '../../audio/sfx';
import { kit } from '../../game/guys';
import type { Look } from '../../game/look';
import type { Outfit } from '../../game/outfit';
import type { Person } from '../person';
import { button, pic } from './desk';
import { GRAN, Granny } from './granny';
import type { Set_ } from './set';
import { Star } from './star';

/** A special evening: what is different, and how it answers what she does. */
export interface Night { step?(dt: number): void; pad?(k: Shout): void; scratch?(): void; drop?(): void; end?(): void }
export interface NightDef { id: string; pic: string; name: string; /** Sets played before it is on the poster. */ need: number; make(s: Set_): Night }
interface Neighbor { look: Partial<Look>; kits?: { any?: string[][] } }
const folk = import.meta.glob<Neighbor>('../../data/people/*.json', { import: 'default' });
const some = (n: number): number => Math.floor(Math.random() * n);
/** Somebody of this evening goes home again. */
const off = (s: Set_, q: Person | null): void => { if (!q) return; q.doll.tune = null; if (s.w.place === s.p) s.w.remove(q); };

export const NIGHTS: readonly NightDef[] = [
  { id: 'granny', pic: 'x-dj-granny', name: 'Grandma night', need: 1, make: (s) => {
    const g = new Granny(); s.pair = true; const at = [0.8, 0.3]; let who: Person | null = null; let over = false; let bar = 0; const go = (k?: number): void => { if (who) { g.next(k); s.floor.clap(3); } };
    s.g.join(GRAN, kit(['cable-crop-cardigan:0', 'satin-trousers:0', 'platform-sneakers:0', 'superstar-shades:1']), [0.8, 0.3], 30, (q) => { if (over) { off(s, q); return; } who = q; q.doll.pose = 'idle'; q.doll.tune = g.tune; });
    return { step: (dt) => { if (!who) return; const p = s.snd.pulse(); g.step(dt, who, p.beat); const to = s.front ? [0.95, -2.3] : [0.8, 0.3]; const k = 1 - Math.exp(-dt * 3); at[0]! += (to[0]! - at[0]!) * k; at[1]! += (to[1]! - at[1]!) * k; who.x = at[0]!; who.z = at[1]!;  if (p.bar !== bar) { bar = p.bar; if (bar % 4 === 0) g.next(); } }, pad: () => go(), scratch: () => go(3), drop: () => { go(6); s.floor.wave(); }, end: () => { if (over) return; over = true; off(s, who); } };
  } },
  { id: 'sunset', pic: 'x-dj-slow', name: 'Sunset', need: 2, make: (s) => {
    // Golden hour: the last sun comes in, and every lamp in the hall takes its colors.
    s.floor.gold(true); s.snd.tint = ['#ffb347', '#ff7a5c', '#ff9ec4']; s.floor.wave(); return { drop: () => s.floor.wave(), end: () => { s.snd.tint = null; s.floor.gold(null); } };
  } },
  { id: 'silent', pic: 'x-dj-cans', name: 'Silent disco', need: 3, make: (s) => {
    // Everybody hears the music in headphones. When she lifts hers, the hall is nearly silent: shoes, and people who sing along not quite right.
    s.floor.headphones(true); let up = false; let t = 0; let over = false; const b = button('dj-o', pic('x-dj-cans'), 'Lift the headphones', () => lift(!up)); b.setAttribute('aria-pressed', 'false'); s.tools.prepend(b); const SING = ['yeah', 'oh', 'da', 'ah', 'ba', 'oo'];
    const lift = (v: boolean): void => { if (over || v === up) return; up = v; t = 0.6; b.setAttribute('aria-pressed', String(v)); s.snd.through(v ? 'leak' : 'open', 0.3); s.wear.ears = !v; s.wear.put(); sfx.pop(); if (v) { s.star.do('lift', 2.2); s.g.later(0.9, () => { if (up) sfx.giggle(); }); } else s.star.do('up', 1.6); };
    return { step: (dt) => { if (!up || (t -= dt) > 0) return; t = 0.45 + Math.random() * 0.9; if (Math.random() < 0.62) s.snd.club.taste({ key: 57 + some(15) + (Math.random() < 0.6 ? 0.4 : 0), word: SING[some(SING.length)]! }); else sfx.shuffle(); }, drop: () => { if (up) { sfx.giggle(); s.secret('dj-silent'); } }, end: () => { if (over) return; lift(false); over = true; b.remove(); s.floor.headphones(false); } };
  } },
  { id: 'guest', pic: 'x-dj-two', name: 'Two DJs', need: 5, make: (s) => {
    // Side by side with somebody from town: eight bars each. Whoever is not playing dances and claps.
    const other = new Star(1); let q: Person | null = null; let over = false; let turn: 'her' | 'guest' = 'her'; let since = -1; s.shift = 0.5; s.pair = true; const all = Object.values(folk);
    const come = async (): Promise<void> => { for (let i = 0; i < 8 && !over; i++) { const d = await all[some(all.length)]!(); const o = d.kits?.any?.[0]; if (!o) continue; const wear: Outfit = { ...kit(o), ...kit([`big-headphones:${1 + some(5)}`, `${['moon-shades', 'disco-visor', 'superstar-shades'][some(3)]}:${some(6)}`]) }; delete wear.bag; s.g.join(d.look, wear, [-0.6, -2.4], 0, (p) => { if (over) { off(s, p); return; } q = p; p.doll.tune = other.tune; other.do('wave', 2); s.floor.clap(4); s.snd.club.cheer(0.5); }); return; } }; void come().catch(() => { /* nobody is free tonight: she plays alone */ });
    return { step: (dt) => {
      if (!q) return; const p = s.snd.pulse(); q.sit([-0.5, 1.35, -2.01], 0, 'idle'); q.doll.seated = false; other.step(dt, p, turn === 'guest' ? s.snd.club.fade : other.fader); if (since < 0) since = p.bar; if (p.bar - since < 8 || s.snd.club.holding) return; since = p.bar;
      if (turn === 'her') { turn = 'guest'; s.star.do('clap', 5); other.do('up', 1.6); s.hero = other; s.auto(true); } else { turn = 'her'; s.hero = s.star; other.do('clap', 6); s.star.do('up', 1.6); s.auto(false); s.floor.hands(3); }
    }, drop: () => other.do('jump', 7), end: () => { if (over) return; over = true; s.hero = s.star; s.shift = 0; s.pair = false; off(s, q); } };
  } },
];
