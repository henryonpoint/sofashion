import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { buildProp } from '../../view/build';
import { rnd, upright, v3 } from '../campus/kit';
import type { Person } from '../person';
import type { Knob } from '../rides/kit';
import { MOVES, moveKnob, phrase, type Day } from './day';
import { shoot } from './photo';
import { WAFFLE } from './seats';

const AT: Spot2 = [6.6, 2.0]; const ALL: [string, number, number][] = [['c1', -1.25, -1.0], ['otter', 1.35, -0.9], ['t1', -0.45, -1.9], ['o2', 0.55, -1.9]];
/** Half-time: both teams, the squad and the otter dance together. Then there are waffles for everybody, whatever the board says. */
export function show(d: Day): void {
  const { k, w } = d; const { g } = k; let WHO = ALL; let n = 0; let last = ''; let end = false; let t = 0; const plates: ReturnType<typeof buildProp>[] = [];
  const all = (): Person[] => [w.me, ...k.guests, ...d.who(...WHO.map((q) => q[0]))];
  const go = (id: string): void => { if (end) return; last = id; n++; sfx.pop(); for (const q of ['me', 'pal0', 'pal1', ...WHO.map((x) => x[0])]) d.dancer(q).go(id); phrase(n, 1, 0.7); phrase(n, 0, 0.5); d.fans.cheer(1.5); const cols = [['#8e2f4f', '#f7ecd8'], ['#2f8f8a', '#7fd6c2'], ['#ffd95e', '#fff3c4']][n % 3]!; for (const s of [-1, 1]) g.fx.burst([AT[0] + s * 1.5, 0.3, AT[1] - 0.6], { n: 16, up: 4.2, out: 0.7, cols, secs: 1.4 }); if (n === 5) d.fans.wave(); };
  /** Everybody gets one, winners or not: today there is only good news. */
  const treat = (): void => {
    if (end) return; end = true; t = 0; sfx.ding(); if (d.score[0] !== d.score[1]) d.goal(d.score[0] > d.score[1] ? 1 : 0); d.fans.cheer(5); sfx.applause();
    for (const q of all()) { const o = buildProp({ parts: WAFFLE }); o.scale.setScalar(1.35); plates.push(o); q.doll.tune = null; q.doll.group.rotation.y = 0; if (q.walking) q.halt(); q.doll.give(o); q.doll.pose = 'cheer'; } for (let i = 0; i < 4; i++) g.later(i * 0.7, () => g.fx.burst([AT[0] + rnd(-1.4, 1.4), 2.8, AT[1] - 0.5], { n: 30, up: 1.6, out: 2, secs: 1.8 })); g.later(1.8, () => { if (!k.act) return; for (const q of all()) q.doll.pose = 'eat'; sfx.munch(); }); g.later(4.6, () => { if (!k.act) return; for (const q of all()) q.doll.pose = 'cheer'; });
    w.say(v3(AT[0], 3.0, AT[1]), ['fd-leaf', 'cu-waffle', 'fd-otter', 'heart'], 4); if (store.once('field:show')) store.earn(10, 1); d.did.add('show');
  };
  /** Whoever is not on the stage plays on further away, out of the picture. */
  const AWAY: [string, number, number][] = [['t1', 0.2, -1.6], ['t2', -1.2, 0.8], ['o1', -2.2, 1.4], ['o2', 12.2, -2.6]]; const clear = (): void => { for (const [id, x, z] of AWAY) if (!WHO.some((q) => q[0] === id) && !d.busy(id)) d.call(id, [x, z], 0); };
  d.p.on('show', () => {
    WHO = ALL.slice(0, w.life.meeting.mates.length > 1 ? 2 : 4);
    if (!k.open({ view: { at: v3(AT[0], upright() ? 1.2 : 1.1, AT[1] - 0.4), tall: upright() ? 6.6 : 4.0, wide: 3.7, pitch: 8, clear: 4, ease: 4 }, pals: [[AT[0] - 0.95, AT[1] + 0.05, 0], [AT[0] + 0.95, AT[1] + 0.05, 0]],
      knobs: [...MOVES.slice(0, 5).map(([id, label]): Knob => ({ pic: moveKnob(id), label, gone: () => end, tap: () => go(id), lit: () => last === id })), { pic: 'cu-waffle', label: 'Waffles for all', big: true, gone: () => end, tap: treat }, { pic: 'camera', label: 'Photo', tap: () => shoot(d, AT[0], AT[1] - 0.4, 3.7) }],
      flick: (x, y) => { if (Math.hypot(x, y) > 0.05) go(Math.abs(x) > Math.abs(y) ? 'spin' : y < 0 ? 'jump' : 'star'); },
      step: (dt) => {
        t += dt; clear(); if (end) return; for (const [id, x, z] of WHO) { if (!d.busy(id)) d.call(id, [AT[0] + x, AT[1] + z], 0); const q = d.who(id)[0]; if (q && !q.walking) { q.doll.tune ??= d.dancer(id).tune; q.doll.group.rotation.y = d.dancer(id).turned * Math.PI * 2; } }
        k.guests.forEach((q, i) => { const e = d.dancer(`pal${i}`); if (q.walking) return; if (!q.doll.tune) { e.go(last || 'hands'); q.doll.tune = e.tune; } q.doll.group.rotation.y = e.turned * Math.PI * 2; }); w.me.doll.group.rotation.y = d.dancer('me').turned * Math.PI * 2; w.me.doll.group.position.y = 0.155;
      },
      end: () => { for (const q of all()) { q.doll.give(null); if (q !== d.who('c1')[0] && q !== d.who('otter')[0]) q.doll.tune = null; else { const id = q === d.who('otter')[0] ? 'otter' : 'c1'; q.doll.tune = (f) => { if (!q.walking) d.dancer(id).tune(f); }; } q.doll.pose = 'idle'; } for (const o of plates) o.traverse((m) => { (m as unknown as { geometry?: { dispose(): void } }).geometry?.dispose(); }); plates.length = 0; for (const [id] of WHO) d.dancer(id).go('hands'); d.free(...WHO.map((q) => q[0]), ...AWAY.map((q) => q[0])); w.me.put([AT[0], AT[1] + 1.5], 0); } })) return;
    n = 0; last = ''; end = false; w.me.put(AT, 0); const e = d.dancer('me'); e.go('hands'); w.me.doll.tune = e.tune; d.fans.cheer(2); sfx.star(); w.say(w.me, ['fd-show', 'heart'], 1.6);
  });
}
