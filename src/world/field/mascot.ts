import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import type { Frame } from '../../view/poses';
import { upright, v3 } from '../campus/kit';
import type { Person } from '../person';
import { moveKnob, type Day } from './day';
import { asDean } from './gear';
import { shoot } from './photo';

const AT: Spot2 = [9.3, -4.6]; const GAP = 0.62;
/** One arm up to the other one, for a high five. */
const five = (f: Frame, side: 0 | 1, e: number): void => { const a = f.arm[side]; const h = [0.31, 1.13, 0.16]; a.h = a.h.map((v, i) => v + (h[i]! - v) * e); a.e = [1, -0.5, -0.3]; a.f = [0.2, 1, 0.1]; a.n = [0.6, 0, 1]; a.lift = 0.05 * e; };
const hug = (f: Frame, side: 0 | 1, e: number): void => { const a = f.arm[side]; const h = [0.34, 0.95, 0.12]; a.h = a.h.map((v, i) => v + (h[i]! - v) * e); a.e = [0.6, -0.8, -0.3]; a.f = [1, 0.1, 0.1]; a.n = [0, 0, -1]; a.lift = 0.05 * e; f.r.head = [0.04, 0, (side ? -0.16 : 0.16) * e]; f.r.chest = [0, 0, (side ? -0.07 : 0.07) * e]; };
/** She is Dean for a while, and the otter from Pebble Bay is the best friend a cat can have. */
export function mascot(d: Day): void {
  const { k, w } = d; const { g } = k; let act = ''; let t = 0; let n = 0; let i = 0; const DANCE = ['hands', 'twist', 'spin', 'star', 'roll', 'wave', 'jump']; let other: Person | null = null;
  const env = (T: number): number => Math.min(1, Math.max(0, Math.min(t / 0.28, (T - t) / 0.35)));
  const set = (a: string): void => { if (act && a !== 'dance') return; act = a; t = 0; n++; if (n >= 3) d.done('mascot'); };
  const dance = (): void => { if (act && act !== 'dance') return; act = 'dance'; t = 0; n++; const id = DANCE[i++ % DANCE.length]!; for (const q of ['me', 'otter', 'pal0', 'pal1']) d.dancer(q).go(id); sfx.pop(); d.fans.cheer(1.6); if (n >= 3) d.done('mascot'); };
  d.p.on('mascot', () => {
    if (!k.open({ view: { at: v3(AT[0], upright() ? 1.05 : 0.98, AT[1] - 0.1), tall: upright() ? 5.2 : 3.3, wide: w.life.meeting.mates.length ? 3.9 : 2.9, pitch: 6, clear: 3.6, ease: 4 }, pals: [[AT[0] - 1.45, AT[1] - 0.5, 25], [AT[0] + 1.45, AT[1] - 0.5, -25]],
      knobs: [{ pic: moveKnob('spin'), label: 'Dance', big: true, tap: dance }, { pic: 'fe-wave', label: 'Wave', tap: () => { if (act && act !== 'dance') return; set('wave'); if (act !== 'wave') act = 'wave'; t = 0; w.me.doll.pose = 'wave'; if (other) other.doll.pose = 'wave'; d.fans.wave(); sfx.giggle(); } }, { pic: 'fd-five', label: 'High five', big: true, tap: () => { if (act && act !== 'dance') return; act = ''; set('five'); } }, { pic: 'fd-hug', label: 'Hug', tap: () => { if (act && act !== 'dance') return; act = ''; set('hug'); } }, { pic: 'camera', label: 'Photo', tap: () => shoot(d, AT[0], AT[1] - 0.1, 3.0) }],
      flick: () => dance(),
      step: (dt) => {
        t += dt; other = d.who('otter')[0] ?? null; if (!d.busy('otter')) d.call('otter', [AT[0] + GAP, AT[1]], 0); const e = d.dancer('me'); const o = d.dancer('otter'); const was = act;
        if (act === 'dance') { if (t > 7) { act = ''; } } else if (act === 'five') { if (t > 0.42 && t - dt <= 0.42) { sfx.snap(); sfx.pop(); g.fx.burst([AT[0], 1.75, AT[1] + 0.2], { n: 22, up: 1.6, out: 1.3, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); d.fans.cheer(1.6); } if (t > 1.2) act = ''; } else if (act === 'hug') { if (t > 0.5 && t - dt <= 0.5) { sfx.sparkle(); w.say(v3(AT[0], 2.35, AT[1]), ['fd-leaf', 'heart', 'fd-drops'], 1.8); } if (t > 2.4) act = ''; } else if (act === 'wave' && t > 2) act = '';
        if (was && !act) { w.me.doll.pose = 'idle'; if (other) other.doll.pose = 'idle'; } const near = act === 'hug' ? env(2.4) * 0.17 : 0; const step = act === 'five' ? env(1.2) * 0.04 : 0;
        w.me.doll.group.position.x = AT[0] - GAP + near + step; w.me.doll.group.rotation.y = act === 'dance' ? e.turned * Math.PI * 2 : (act === 'five' || act === 'hug' ? 0.5 : 0.12); if (act !== 'dance') { e.stop(); o.stop(); } if (other && !other.walking) { other.doll.group.position.x = AT[0] + GAP - near - step; other.doll.group.rotation.y = act === 'dance' ? o.turned * Math.PI * 2 : (act === 'five' || act === 'hug' ? -0.5 : -0.12); }
        k.guests.forEach((q, j) => { const id = `pal${j}`; if (!q.doll.tune && !q.walking) { const h = d.dancer(id); q.doll.tune = h.tune; } if (act === 'dance') q.doll.group.rotation.y = d.dancer(id).turned * Math.PI * 2; else d.dancer(id).stop(); });
      },
      end: () => { act = ''; const q = d.who('otter')[0]; if (q) q.doll.tune = (f: Frame) => { if (!q.walking) d.dancer('otter').tune(f); }; d.free('otter'); d.dancer('otter').go('hands'); d.undress(); d.drop('me'); w.me.doll.tune = null; for (const p of k.guests) p.doll.tune = null; w.me.put(AT, 0); w.say(w.me, ['cu-dean', 'heart'], 1.2); } })) return;
    n = 0; act = ''; t = 0; w.me.put([AT[0] - GAP, AT[1]], 0); d.dress(['dance-jumpsuit:4', 'canvas-lows:0']); d.rig('me', () => asDean(g, w.me)); const e = d.dancer('me'); w.me.doll.tune = (f) => { e.tune(f); if (act === 'five') five(f, 0, env(1.2)); if (act === 'hug') hug(f, 0, env(2.4)); };
    d.call('otter', [AT[0] + GAP, AT[1]], 0, (q) => { q.act('wave', 1.6); const o = d.dancer('otter'); q.doll.tune = (f) => { if (q.walking) return; o.tune(f); if (act === 'five') five(f, 1, env(1.2)); if (act === 'hug') hug(f, 1, env(2.4)); }; }); sfx.meow(); w.say(w.me, ['cu-dean', '!'], 1.6);
  });
}
