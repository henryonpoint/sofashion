import { sfx } from '../../audio/sfx';
import type { Spot2 } from '../../game/types';
import { upright, v3 } from '../campus/kit';
import type { Knob } from '../rides/kit';
import { march, MOVES, moveKnob, phrase, plays, type Day } from './day';
import { cheers, player } from './gear';
import { shoot } from './photo';

const CHEER: Spot2 = [-4.2, -4.7]; const BAND: Spot2 = [5.6, -3.7];
/** She leads the squad: every move she picks they all do together, and the stands answer. */
export function cheer(d: Day): void {
  const { k, w } = d; const { g } = k; let n = 0; let answer = 0; let last = ''; let big = 0;
  const all = (id: string): void => { for (const q of ['c1', 'c2', 'c3', 'me', 'pal0', 'pal1']) d.dancer(q).go(id); };
  const go = (id: string): void => {
    if (big > 0) return; last = id; n++; all(id); sfx.pop(); phrase(n, 0, 0.8); answer = 1.1; if (n % 4 === 0) g.later(1.6, () => { if (k.act && !big) { d.fans.wave(); g.fx.burst([CHEER[0], 2.4, CHEER[1] - 0.6], { n: 40, up: 2.6, out: 2.4, secs: 1.6, cols: ['#8e2f4f', '#ffd95e', '#f7ecd8', '#ff8fb8'] }); sfx.star(); d.done('cheer'); } }); k.hud.count([0, 1, 2, 3].map((i) => (i < ((n - 1) % 4) + 1 ? 1 : 0)), 'fd-pom'); };
  const show = (): void => { if (big > 0) return; big = 5; all('jump'); d.fans.cheer(4.6); sfx.applause(); d.done('cheer'); for (const t of [0, 0.9, 1.8, 2.7]) g.later(t, () => { phrase(Math.round(t), 0); g.fx.burst([CHEER[0] + (t % 1.8 ? 0.9 : -0.9), 2.2, CHEER[1] - 0.4], { n: 26, up: 2.4, out: 1.8, cols: ['#8e2f4f', '#ffd95e', '#f7ecd8', '#ff8fb8'] }); }); g.later(2.4, () => all('star')); w.say(v3(CHEER[0], 2.9, CHEER[1]), ['fd-leaf', 'heart', 'fd-leaf'], 3); };
  /** The squad stands behind her, in the gaps between her and her friends. */
  const row = (): void => { const two = w.life.meeting.mates.length > 0; ['c1', 'c2', 'c3'].forEach((id, i) => { if (two && i === 1 || d.busy(id)) return; d.call(id, [CHEER[0] + [-1, 0, 1][i]! * (two ? 0.68 : 1.15), CHEER[1] - (two ? 1.15 : [1.0, 1.5, 1.0][i]!)], 0); }); };
  d.p.on('cheer', () => {
    if (!k.open({ view: { at: v3(CHEER[0], upright() ? 1.25 : 1.15, CHEER[1] - 0.6), tall: upright() ? 6.4 : 3.9, wide: 3.7, pitch: 7, clear: 4, ease: 4 }, pals: [[CHEER[0] - 1.35, CHEER[1] + 0.05, 0], [CHEER[0] + 1.35, CHEER[1] + 0.05, 0]],
      knobs: [...MOVES.slice(0, 5).map(([id, label]): Knob => ({ pic: moveKnob(id), label, tap: () => go(id), lit: () => last === id && !big })), { pic: 'fd-big', label: 'All together', big: true, tap: show }, { pic: 'camera', label: 'Photo', tap: () => shoot(d, CHEER[0], CHEER[1] - 0.5, 3.6) }],
      flick: (x, y) => { if (Math.hypot(x, y) > 0.05) go(Math.abs(x) > Math.abs(y) ? 'spin' : y < 0 ? 'jump' : 'star'); },
      step: (dt) => {
        if (answer > 0 && (answer -= dt) <= 0) { d.fans.cheer(1.7); sfx.applause(); w.say(v3(1, 3.2, -9.4), [moveKnob(last), 'heart'], 1.5); } if (big > 0) big -= dt; w.me.doll.group.rotation.y = d.dancer('me').turned * Math.PI * 2;
        k.guests.forEach((q, i) => { const id = `pal${i}`; if (q.walking) return; if (!q.doll.tune) { const e = d.dancer(id); d.rig(id, () => cheers(g, q)); e.go(last || 'hands'); q.doll.tune = e.tune; } q.doll.group.rotation.y = d.dancer(id).turned * Math.PI * 2; });
        row(); ['c1', 'c2', 'c3'].forEach((id) => { const f = d.crew.of(id); if (f?.q && f.busy && !f.q.walking) f.q.doll.group.rotation.y = d.dancer(id).turned * Math.PI * 2;  });
      },
      end: () => { for (const id of ['c1', 'c2', 'c3']) { const f = d.crew.of(id); if (f?.q) f.q.doll.group.visible = true; } d.free('c1', 'c2', 'c3'); d.undress(); d.drop('me'); w.me.doll.tune = null; for (const i of [0, 1]) d.drop(`pal${i}`); for (const q of k.guests) q.doll.tune = null; w.me.put(CHEER, 0); } })) return;
    n = 0; answer = 0; big = 0; last = ''; w.me.put(CHEER, 0); d.dress(d.team); d.dressPals((guy) => d.teamOf(guy)); d.rig('me', () => cheers(g, w.me)); const e = d.dancer('me'); e.go('hands'); w.me.doll.tune = e.tune; row(); w.say(w.me, ['fd-pom', 'heart'], 1.4); k.hud.count([0, 0, 0, 0], 'fd-pom');
  });
}

const FORMS: readonly { pic: string; name: string; at: (i: number, n: number, b: number) => [number, number] }[] = [
  { pic: 'fd-line', name: 'Line', at: (i, n) => [(i - (n - 1) / 2) * Math.min(0.92, 3.5 / n), Math.abs(i - (n - 1) / 2) * 0.05] },
  { pic: 'fd-arrow', name: 'Arrow', at: (i, n) => [(i - (n - 1) / 2) * Math.min(0.92, 3.5 / n), 0.55 - Math.abs(i - (n - 1) / 2) * 0.55] },
  { pic: 'fd-ring', name: 'Circle', at: (i, n, b) => { const a = i / n * Math.PI * 2 + b * 0.16; return [Math.sin(a) * 1.2, Math.cos(a) * 0.75 - 0.3]; } },
];
/** The band marches on the spot, turns into figures and plays the team's own tune, four notes for every tap. */
export function band(d: Day): void {
  const { k, w } = d; const { g } = k; let what = 0; let form = 0; let n = 0; let loud = 0; let next = -1; const spots = new Map<string, [number, number]>(); const NAMES = ['b1', 'b2', 'b3'];
  const take = (i: number): void => { what = i; d.plays = i; d.rig('me', () => player(g, w.me, i)); sfx.pick(); };
  const tap = (): void => { if (next >= 0) return; next = n++; loud = 2.2; sfx.tap(); if (n % 3 === 0) d.fans.cheer(2); if (n === 4) { d.done('band'); g.fx.burst([BAND[0], 2.4, BAND[1]], { n: 36, up: 2.4, out: 2.2, secs: 1.5, cols: ['#ffd95e', '#f7ecd8', '#8e2f4f'] }); w.say(w.me, ['s-notes', 'heart'], 2); } };
  d.p.on('band', () => {
    if (!k.open({ view: { at: v3(BAND[0], upright() ? 1.2 : 1.1, BAND[1] - 0.2), tall: upright() ? 6.4 : 3.9, wide: 3.9, pitch: 8, clear: 4, ease: 4 }, pals: [[BAND[0] - 1.4, BAND[1] - 0.4, 0], [BAND[0] + 1.4, BAND[1] - 0.4, 0]],
      knobs: [...['fd-drum', 'fd-trumpet', 'fd-cymbals'].map((pic, i): Knob => ({ pic, label: ['Drum', 'Trumpet', 'Cymbals'][i]!, tap: () => take(i), lit: () => what === i })), { pic: 's-notes', label: 'Play', big: true, tap }, { pic: 'fd-ring', label: 'March', big: true, tap: () => { form = (form + 1) % FORMS.length; sfx.pop(); w.say(v3(BAND[0], 2.7, BAND[1]), [FORMS[form]!.pic], 1.2); } }, { pic: 'camera', label: 'Photo', tap: () => shoot(d, BAND[0], BAND[1] - 0.2, 3.6) }],
      flick: () => tap(),
      step: (dt) => {
        loud = Math.max(0, loud - dt); if (next >= 0 && Math.floor(d.beat * 2) !== Math.floor((d.beat - dt * 2) * 2)) { const i = next; next = -1; phrase(i, what); NAMES.forEach((_, j) => { if (j !== what) phrase(i, j, 0.35); }); }
        for (const id of NAMES) if (!d.busy(id)) d.call(id, [BAND[0], BAND[1] - 0.7], 0, () => { spots.set(id, [d.who(id)[0]!.x - BAND[0], d.who(id)[0]!.z - BAND[1]]); });
        k.guests.forEach((q, i) => { const id = `pal${i}`; if (q.walking || q.doll.tune) return; const inst = i ? 2 : 0; d.rig(id, () => player(g, q, inst)); d.pals[i] = inst; spots.set(id, [q.x - BAND[0], q.z - BAND[1]]); q.doll.tune = (f) => { march(f, d.beat); plays(f, inst, d.beat, Math.max(0, Math.cos(d.beat * Math.PI * 2)) ** 3); }; });
        const l: [string, typeof w.me][] = [['pal0', k.guests[0]], ['b1', d.who('b1')[0]], ['me', w.me], ['b2', d.who('b2')[0]], ['b3', d.who('b3')[0]], ['pal1', k.guests[1]]].filter((q): q is [string, typeof w.me] => !!q[1] && !(q[1] as typeof w.me).walking && spots.has(q[0] as string));
        l.forEach(([id, q], i) => { const [x, z] = FORMS[form]!.at(i, l.length, d.beat); const s = spots.get(id)!; const e = Math.min(1, dt * 2.2); s[0] += (x - s[0]) * e; s[1] += (z - s[1]) * e; q.x = BAND[0] + s[0]; q.z = BAND[1] + s[1]; q.doll.group.position.x = q.x; q.doll.group.position.z = q.z; q.doll.group.rotation.y = Math.sin(d.beat * Math.PI) * 0.05; });
      },
      end: () => { spots.clear(); d.plays = -1; d.pals.fill(-1); next = -1; d.free(...NAMES); d.undress(); d.drop('me'); w.me.doll.tune = null; for (const i of [0, 1]) d.drop(`pal${i}`); for (const q of k.guests) q.doll.tune = null; w.me.put([BAND[0], BAND[1] - 0.4], 0); } })) return;
    form = 1; n = 0; w.me.put(BAND, 0); spots.set('me', [0, 0]); d.dress(['maple-varsity:4', 'oxford-shirt:0', ...(w.me.doll && d.team.includes('maple-kilt:0') ? ['maple-kilt:0'] : ['pleated-trousers:1']), 'canvas-lows:1']); take(0); w.me.doll.tune = (f) => { march(f, d.beat); plays(f, what, d.beat, loud > 0 ? Math.max(0, Math.cos(d.beat * Math.PI * 2)) ** 3 : 0.3); }; w.say(w.me, ['fd-drum', 'fd-trumpet', 'fd-cymbals'], 1.8);
  });
}
