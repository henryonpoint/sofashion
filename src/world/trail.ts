import { sfx } from '../audio/sfx';
import type { Fx } from './fx';
import type { Person } from './person';
import type { Place, World } from './world';

/** The scent she is wearing right now: its colors float around her for a while, also outside on the Avenue. */
let now: { cols: string[]; until: number } | null = null;
export function spray(w: World, fx: Fx, cols: string[], secs = 60): void { now = { cols, until: performance.now() + secs * 1000 }; sfx.steam(); fx.burst([w.me.x + 0.12, 1.25, w.me.z + 0.16], { n: 40, cols: [...cols, '#ffffff'], up: 1, out: 1.1, fall: 0.4, size: 0.09, secs: 2 }); }
/** Lets it follow her in this place, and people she passes notice. */
export function trail(w: World, p: Place, fx: Fx): void {
  let t = 0; const met = new Map<Person, number>(); let clock = 0;
  p.each((dt) => {
    clock += dt; if (!now || w.focus || (t -= dt) > 0) return; t = w.me.walking ? 0.07 : 0.16; if (performance.now() > now.until) { now = null; return; } const a = Math.random() * 6.28; const { x, z } = w.me;
    fx.burst([x + Math.cos(a) * 0.3, 0.45 + Math.random() * 0.9, z + Math.sin(a) * 0.3], { n: p.def.room ? 1 : 2, cols: [now.cols[Math.floor(Math.random() * now.cols.length)]!, '#fff6fb'], up: 0.4, out: 0.3, fall: 0.25, size: p.def.room ? 0.075 : 0.15, secs: 2 });
    if (w.busy) return; const q = p.people.find((o) => Math.hypot(o.x - x, o.z - z) < 1.7 && clock > (met.get(o) ?? 0)); if (!q) return; met.set(q, clock + 14); if (!q.sitting && !q.walking) q.face(x, z); w.say(q, [['s-flower', 'heart'], ['s-wow'], ['heart']][Math.floor(Math.random() * 3)]!, 2);
  });
}
