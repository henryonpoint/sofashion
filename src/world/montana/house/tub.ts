import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { wears } from '../../../game/salon';
import { isSurf, suits, swimLook, swimOutfit } from '../../../game/slides';
import type { Outfit } from '../../../game/outfit';
import { store } from '../../../store';
import { calm } from '../../../view/calm';
import type { House } from '../../house';
import type { Person } from '../../person';
import type { Place, World } from '../../world';

/** What someone wears in the warm water: a swimsuit, or a shirt and shorts. Never less. */
type Look = Parameters<typeof swimLook>[0];
const suit = (look: Look, own: Outfit, k: number): Outfit => { if (look.guy) return wears('plain-tee:0 sweat-shorts:0'); const all = suits((id, price) => store.has(id, price)); const l = k ? all.filter((s) => isSurf(s.id)) : all; return swimOutfit(own, l[(k * 2) % l.length] ?? all[0]!); };

/** The hot tub, wherever she puts it in the house: whoever sits in it wears a swimsuit, the water bubbles and steams, and everyone gets their clothes back after. A friend who is with her climbs in too. */
export function hotTub(w: World, p: Place, h: House): void {
  let gone = false; let wet = false; const pals = new Set<string>(); let t = 0; let hum = 0;
  /** The middle and height of the tub this person sits in, or null. */
  const tubOf = (q: Person): THREE.Vector3 | null => { if (!q.sitting) return null; const g = q.doll.group.position; for (const d of h.rooms) for (const i of d.state.items) { if (i.item !== 'mh-hot-tub') continue; const o = d.furniture.pose(i); const x = d.at.x + o.x; const z = d.at.z + o.z; if (Math.hypot(g.x - x, g.z - z) < 1.05) return new THREE.Vector3(x, 0.98, z); } return null; };
  const change = async (on: boolean): Promise<void> => { wet = on; sfx.zip(); const m = store.me; try { await (on ? w.me.doll.dress(swimLook(m.look), suit(m.look, m.outfit, 0)) : w.dress()); } catch { /* not on this device: she keeps what she wears */ } if (gone && on) void w.dress(); };
  p.leave(() => { gone = true; if (wet) { wet = false; void w.dress(); } });
  p.each((dt) => {
    const at = tubOf(w.me); if (!!at !== wet) void change(!!at);
    if (at && store.once('mt:tub')) { h.fx.burst(at, { n: 26, up: 2.4, cols: ['#ffffff', '#c9f0f4', '#ffe7a8'] }); sfx.star(); }
    for (const m of w.life.meeting.mates) { const on = !!tubOf(m.n.p); if (on === pals.has(m.n.id)) continue; if (on) { pals.add(m.n.id); sfx.splash(); const k = pals.size; void w.life.wear(m.n, (look, own) => ({ ...suit(look, own, k) })).catch(() => {}); } else { pals.delete(m.n.id); void w.life.wear(m.n, null).catch(() => {}); } }
    if (!at) return; const slow = calm() ? 3 : 1;
    // Bubbles come up all over, warm steam drifts away, and it hums softly.
    if ((t -= dt) <= 0) { t = 0.16 * slow; const a = Math.random() * 6.28; const r = Math.sqrt(Math.random()) * 0.78; h.fx.burst([at.x + Math.cos(a) * r, at.y - 0.13, at.z + Math.sin(a) * r], { n: 2, up: 0.25, out: 0.12, secs: 0.7, size: 0.05, fall: 0.2, cols: ['#ffffff', '#dff6f6'], ring: Math.random() < 0.5 }); if (Math.random() < 0.4) h.fx.burst([at.x + Math.cos(a) * r, at.y, at.z + Math.sin(a) * r * 0.6], { n: 1, up: 0.5, out: 0.12, secs: 3, size: 0.34, fall: -0.02, cols: ['#ffffff'], soft: true }); }
    if ((hum -= dt) <= 0) { hum = 2.6 + Math.random() * 2.4; sfx.bubbles(); if (Math.random() < 0.35) { tone(520, 700, 0.3, 0.02, 'sine'); w.say(w.me, [store.get().time === 'night' ? 'star' : 'sun', 'heart'], 2); } }
  });
}
