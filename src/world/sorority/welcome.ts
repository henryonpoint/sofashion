import { Singer } from '../../audio/sing';
import { sfx, tone } from '../../audio/sfx';
import { wear } from '../../game/outfit';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import { B, C, F, O, S, T } from '../rides/kit';
import { midOf } from './rooms';
import type { Stage } from './stage';
import { host, HOSTS, type Sis } from './who';

const GOLD = '#e8b04a'; const BERRY = '#c65b7c';
export const GIRLS = HOSTS.filter((h) => h.id !== 'so-dot').map((h) => h.id);
/** What she has done of welcome week. */
export const ROUNDS = ['so:bead', 'so:board', 'so:song'] as const;
export const ready = (): boolean => store.did('so:tour') && ROUNDS.every((r) => store.did(r));
export const sister = (): boolean => store.get().uni.sister;
/** Coins once for each thing. */
export function thanks(id: string, n = 10): void { if (store.once(id)) { sfx.coin(); store.earn(n, 1); } }

/** Tess shows the house. */
export async function tour(s: Stage): Promise<void> {
  const q = s.who('so-tess'); const { me } = s; s.free(); q.pace = 2.2;
  await Promise.all([s.walk(q, [0.9, 1.6], -60), s.walk(me, [-0.4, 1.5], 80)]);
  await s.say('so-tess', 'This is the foyer. We take our shoes off. Mostly.', ['so-house', 'laugh']);
  await Promise.all([s.walk(q, [midOf('living') + 1.2, 1.5], -20), s.walk(me, [midOf('living') - 0.2, 1.8], 20)]);
  await s.say('so-tess', 'The living room. The sofa fits seven. Eight, if nobody breathes in.', ['heart', 'laugh']);
  s.who('so-maeve').doll.pose = 'wave'; await s.say('so-maeve', 'Hi! Come and make a bracelet later.', ['so-bead', 'heart']);
  await s.blink(() => { q.put([midOf('kitchen') + 0.7, 1.4], -30); me.put([midOf('kitchen') - 0.5, 1.6], 30); });
  await s.say('so-tess', 'The kitchen. It is always open. The fridge knows all our secrets.', ['yum', 'laugh']);
  s.who('so-dot').doll.pose = 'wave'; await s.say('so-dot', 'Hello, sweetheart. Are you hungry? Yes, you are.', ['yum', 'heart']);
  await s.blink(() => { q.put([midOf('dressing') + 1.1, 1.3], -30); me.put([midOf('dressing') - 0.3, 1.5], 20); });
  await s.say('so-tess', 'And upstairs, the dressing room. We share everything. Ask Yuki.', ['so-dress', 'heart']);
  s.who('so-yuki').act('wave', 2); await s.say('so-yuki', 'Those shoes on the wall? Every pair has a story.', ['shoe', 'star']);
  await s.blink(() => { q.put([midOf('garden') + 1.9, 1.5], -30); me.put([midOf('garden') + 0.5, 1.7], 20); });
  await s.say('so-tess', 'The garden, for dancing and doing nothing. Both are important.', ['so-garden', 'heart']);
  await s.say('so-tess', 'Star is for wonder, heart is for each other, moon is for good naps.', ['so-star', 'so-heart', 'so-moon']);
  thanks('so:tour'); s.pose([q], 'cheer'); s.confetti([midOf('garden') + 1.2, 1.6, 1.4], 30); await s.say('so-tess', 'That is us. Stay as long as you like.', ['heart']);
}

const BEADS: [string, string, string, (x: number) => Part[]][] = [
  ['star', 'so-star', 'Star', (r) => [F('star', r * 2.4, r * 2.4, r * 0.9, 0, 0, 0, GOLD, 3, { f: 'gloss' })]], ['heart', 'so-heart', 'Heart', (r) => [F('heart', r * 2.2, r * 2.2, r, 0, 0, 0, BERRY, 3, { f: 'gloss' })]], ['moon', 'so-moon', 'Moon', (r) => [F('moon', r * 2.3, r * 2.3, r, 0, 0, 0, '#a98be0', 16, { f: 'gloss' })]],
  ['pearl', 'so-pearl', 'Pearl', (r) => [S(r, r, r, 0, -r, 0, '#fffaf0', 12, { f: 'gloss' })]], ['lilac', 'so-lilac', 'Lilac', (r) => [S(r, r, r, 0, -r, 0, '#a98be0', 12, { f: 'gloss' })]], ['gold', 'so-gold', 'Gold', (r) => [S(r, r, r, 0, -r, 0, GOLD, 12, { f: 'metal' })]],
];
/** Friendship bracelets at the sofa table: eight beads in any order. */
export async function bracelet(s: Stage): Promise<void> {
  const x = midOf('living') - 0.75; const at: Vec3 = [x + 0.1, 0.36, 1.35]; const { me } = s;
  await s.blink(() => { me.sit([x - 0.55, 0.53, -0.95], 14); s.sit('so-maeve', [x + 0.55, 0.53, -0.95], -14); s.company([{ at: [x - 2.17, 0.5, 0.06], face: 50, pose: 'sit', sit: true }, { at: [x + 1.2, 0.53, -0.66], face: -24, pose: 'sit', sit: true }]); s.make([C(0.42, 0.05, 0, 0.3, 0, '#c9b3f2', 34, { r: 0.01 }), C(0.09, 0.3, 0, 0, 0, '#a78be0', 14), C(0.26, 0.03, 0, 0, 0, '#a78be0', 24), O(0.42, 0.012, 0, 0.325, 0, GOLD, 40, { e: [90, 0, 0], f: 'metal' })], [at[0], 0, at[2]]); s.look([x, 0.72, 0.1], 2.3, { pitch: 14, ease: 20 }); });
  await s.say('so-maeve', 'One bracelet, eight beads, no rules.', ['so-bead', 'heart']);
  s.make([C(0.34, 0.012, 0, 0, 0, '#efe6fb', 26), C(0.31, 0.004, 0, 0.012, 0, '#fffaf2', 26), O(0.2, 0.004, 0, 0.03, 0, '#8f73c9', 40, { e: [90, 0, 0] })], at); s.look([at[0], 0.36, at[2] + 0.06], 1.0, { pitch: 50, clear: 1.2 });
  const l: string[] = []; const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  while (l.length < 8) {
    s.hush(); s.dots(l, 8); const id = await s.pick(BEADS.map(([k, pic, label]) => ({ id: k, pic, label }))); const b = BEADS.find((q) => q[0] === id)!; const a = (l.length / 8) * Math.PI * 2 + Math.PI * 0.75; const r = 0.044;
    const o = s.make(b[3](r), [at[0] + Math.sin(a) * 0.2, at[1] + 0.05, at[2] + Math.cos(a) * 0.2]); o.rotation.x = -Math.PI / 2; o.rotation.z = 0; const y = o.position.y; const n = l.length; l.push(b[1]); await s.tween(0.28, (k) => { o.position.y = y + (1 - k) * (1 - k) * 0.35; }); tone(scale[n]!, scale[n]! * 1.01, 0.3, 0.09, 'triangle'); s.g.fx.burst([o.position.x, y + 0.04, o.position.z], { n: 5, up: 0.5, out: 0.3, size: 0.02, secs: 0.5 });
  }
  s.dots(l, 8); await s.wait(0.5); s.noDots(); if (!store.me.outfit.jewelry) store.outfit(wear(store.me.outfit, 'jewelry', { id: 'bracelet-stack', col: 0 }));
  s.look([x, 0.85, -0.6], 2.0, { pitch: 10 }); me.doll.pose = 'cheer'; s.pose([s.who('so-maeve')], 'cheer'); sfx.sparkle(); s.confetti([x, 1.3, -0.5], 24);
  const loved = l.reduce<Record<string, number>>((m, k) => ({ ...m, [k]: (m[k] ?? 0) + 1 }), {}); const top = Math.max(...Object.values(loved)); await s.say('so-maeve', top === 8 ? 'Eight of the same. You know what you want. I admire that.' : top >= 4 ? 'You have a favorite. The other beads will cope.' : 'A little of everything. That is how I pack, too.', ['so-bead', 'laugh']); thanks('so:bead');
}

const dot = (n: number, r: number, f: (x: number, z: number, i: number) => Part[]): Part[] => Array.from({ length: n }, (_, i) => { const a = i * 2.4; const q = r * Math.sqrt((i + 0.4) / n); return f(Math.cos(a) * q, Math.sin(a) * q, i); }).flat();
const FOOD: [string, string, string, () => Part[]][] = [
  ['cheese', 'so-cheese', 'Cheese', () => dot(5, 0.085, (x, z, i) => [B(0.06, 0.035, 0.05, x, 0, z, i % 2 ? '#ffd36b' : '#fbe6a4', { r: 0.006, e: [0, i * 40, 0] })])], ['grapes', 'so-grapes', 'Grapes', () => dot(11, 0.085, (x, z, i) => [S(0.026, 0.026, 0.026, x, (i % 3) * 0.016, z, i % 4 ? '#8f73c9' : '#a98be0', 8, { f: 'gloss' })])],
  ['cracker', 'so-cracker', 'Crackers', () => dot(5, 0.07, (x, z, i) => [B(0.075, 0.01, 0.075, x, 0.004 + i * 0.011, z, i % 2 ? '#e2b06c' : '#edc68c', { r: 0.003, e: [0, i * 25, 6] })])], ['berry', 'i-strawberry', 'Berries', () => dot(6, 0.08, (x, z) => [{ s: 'cone', d: [0.03, 0.055], p: [x, 0.0, z], c: '#d8485a', n: 9 } as Part, C(0.024, 0.008, x, 0, z, '#7d9a58', 6)])],
  ['cucumber', 'i-cucumber', 'Cucumber', () => dot(6, 0.08, (x, z, i) => [C(0.037, 0.011, x, i * 0.007, z, '#5f8a4c', 14), C(0.032, 0.002, x, i * 0.007 + 0.011, z, '#d8ecb8', 14)])], ['cookie', 'treat-cookie', 'Cookies', () => dot(5, 0.075, (x, z, i) => [C(0.045, 0.014, x, i * 0.01, z, '#d9a566', 14), S(0.008, 0.006, 0.008, x + 0.014, i * 0.01 + 0.012, z, '#5e3a28', 5), S(0.008, 0.006, 0.008, x - 0.012, i * 0.01 + 0.012, z + 0.014, '#5e3a28', 5)])],
];
/** The snack board on the long island: six heaps, then everybody eats. */
export async function snacks(s: Stage): Promise<void> {
  const x = midOf('kitchen') - 1.28; const at: Vec3 = [x, 0.905, -0.6]; const { me } = s;
  await s.blink(() => { me.put([x - 0.55, -1.42], 6); s.put('so-priya', [x + 0.5, -1.42], -6); s.sit('so-tess', [midOf('kitchen') - 2.98, 0.66, 0.05], 160); s.put('so-dot', [x + 1.22, -1.3], -16); s.company([{ at: [x - 1.3, 0, -1.42], face: 10, pose: 'idle' }, { at: [x - 1.95, 0, -1.36], face: 18, pose: 'idle' }]); s.look([x, 1.2, -0.9], 2.1, { pitch: 14, ease: 20 }); });
  await s.say('so-priya', 'A snack board is a map of good decisions.', ['so-board', 'heart']); s.look([x, 1.1, -0.65], 1.55, { pitch: 32, clear: 1.4 });
  s.make([C(0.33, 0.024, 0, 0, 0, '#a9784c', 34, { f: 'woodx' }), C(0.31, 0.004, 0, 0.024, 0, '#c4935f', 34, { f: 'woodx' })], at); const l: string[] = [];
  while (l.length < 6) { s.hush(); s.dots(l.map((k) => FOOD.find((f) => f[0] === k)![1]), 6); const id = await s.pick(FOOD.map(([k, pic, label]) => ({ id: k, pic, label }))); const f = FOOD.find((q) => q[0] === id)!; const a = (l.length / 6) * Math.PI * 2 + 0.5; const o = s.make(f[3](), [at[0] + Math.sin(a) * 0.19, at[1] + 0.03, at[2] + Math.cos(a) * 0.19]); l.push(id); const y = o.position.y; await s.tween(0.3, (k) => { o.position.y = y + (1 - k * k) * 0.3; o.scale.setScalar(0.6 + 0.4 * k); }); sfx.drop(); s.g.fx.jump(o, 0.14); }
  s.noDots(); s.look([x, 1.1, -0.6], 2.3, { pitch: 16 }); sfx.munch(); s.pose([me, s.who('so-priya')], 'eat'); s.pose([s.who('so-tess'), s.who('so-dot')], 'eat'); await s.wait(1.3); sfx.munch();
  const kinds = new Set(l); await s.say('so-priya', kinds.size === 1 && kinds.has('cookie') ? 'All cookies. A bold board. I respect it.' : kinds.size === 1 ? `Only ${FOOD.find((f) => f[0] === l[0])![2].toLowerCase()}. It has focus.` : kinds.size > 4 ? 'Colorful, crunchy, gone in two minutes. Perfect.' : 'Balanced. Like me on one leg.', ['yum', 'laugh']); await s.say('so-dot', 'I only came for one bite. That was my ninth.', ['yum', 'heart']); thanks('so:board');
}

/** Singing on the stairs: whichever note she picks, the others find one that fits. */
export async function sing(s: Stage): Promise<void> {
  const { me } = s; const all = GIRLS.map((id) => s.who(id)); const spots: [number, number][] = [[0.1, -0.3], [0.24, 0.32], [0.4, -0.3], [0.56, 0.32], [0.73, -0.3], [0.9, 0.2]]; const v = new Singer(0.6);
  try {
    await s.blink(() => { all.forEach((q, i) => s.step(q, spots[i]![0], spots[i]![1], 12)); s.company(['so-priya', 'so-maeve']); me.put([1.05, 1.75], 0); s.put('so-dot', [-0.9, 0.9], 40); s.look([0.75, 1.75, 0.2], 4.0, { pitch: 7, wide: 3.5, ease: 20 }); });
    await s.say('so-bex', 'Pick a note. We will find you.', ['so-song', 'heart']); const chords: [number, number, number][] = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [55, 59, 62]]; let n = 0; let lean = 0; let beat = 0;
    s.each((dt) => { beat += dt; all.forEach((q, i) => { q.doll.group.rotation.z = Math.sin(beat * 2.6 + i * 0.35) * 0.05; }); me.doll.group.rotation.z = Math.sin(beat * 2.6) * 0.05; lean *= 0.95; return true; });
    const seen: string[] = [];
    while (n < 12) {
      s.hush(); s.dots(seen.slice(-8), Math.min(8, seen.length + 1)); const id = await s.pick([{ id: '0', pic: 'so-moon', label: 'Low' }, { id: '1', pic: 'so-heart', label: 'Middle' }, { id: '2', pic: 'so-star', label: 'High' }]); const c = chords[Math.floor(n / 3) % 4]!; const k = +id; seen.push(['so-moon', 'so-heart', 'so-star'][k]!); v.sing(c[k]! + (k === 2 ? 12 : 0)); c.forEach((m, i) => { const hz = 440 * 2 ** ((m - 69) / 12); tone(hz, hz, 1.1, 0.045, i ? 'sine' : 'triangle', i * 0.03); });
      const q = all[(n * 5 + k) % 6]!; q.doll.pose = 'cheer'; me.doll.pose = 'hold'; s.g.fx.burst([q.doll.group.position.x, q.doll.group.position.y + 1.6, q.doll.group.position.z], { n: 6, up: 1.1, out: 0.5, size: 0.06, secs: 1, fall: -0.2, cols: [['#a78be0'], ['#c65b7c'], ['#f0bf55']][k]! }); await s.wait(0.5); q.doll.pose = 'idle'; n++;
    }
    s.noDots(); v.sing(72); [60, 64, 67, 72, 76].forEach((m, i) => { const hz = 440 * 2 ** ((m - 69) / 12); tone(hz, hz, 2.2, 0.05, i % 2 ? 'sine' : 'triangle', i * 0.05); }); s.pose([...all, me], 'cheer'); s.confetti([0.8, 2.6, 0.6], 40); await s.wait(1.8); v.sing(null); sfx.applause(); s.pose([s.who('so-dot')], 'cheer');
    await s.say('so-dot', 'Beautiful. I have something in my eye. It is a tear.', ['heart', 'laugh']); await s.say('so-bex', 'The stairs love your voice. They creaked in tune.', ['so-song', 'star']); thanks('so:song');
  } finally { v.stop(); for (const q of [...all, me]) q.doll.group.rotation.z = 0; }
}

/** Bid day: there is one letter, and it says yes. */
export async function bidDay(s: Stage): Promise<boolean> {
  const { me } = s; const dot = s.who('so-dot');
  await s.blink(() => { me.put([-0.55, 1.45], 60); s.company([{ at: [-1.2, 0, 0.55], face: 40, pose: 'idle' }, { at: [1.45, 0, 0.75], face: -40, pose: 'idle' }]); s.put('so-dot', [0.75, 1.35], -60); s.put('so-tess', [-1.75, 0.55], 60); s.look([0.1, 1.05, 1.2], 2.3, { pitch: 8, ease: 20 }); });
  await s.say('so-dot', 'This came for you. Well. I wrote it. But it came.', ['so-letter', 'heart']);
  const env = s.make([B(0.46, 0.3, 0.012, 0, 0, 0, '#fff6e6', { r: 0.008 }), T(0.004, [[-0.22, 0.29, 0.009], [0, 0.13, 0.009], [0.22, 0.29, 0.009]], '#cdb6ee', 1), F('heart', 0.07, 0.07, 0.014, 0, 0.14, 0.014, '#8f73c9')], [0.1, 0.95, 1.75]); const y = env.position.y; s.each((dt) => { env.userData.t = ((env.userData.t as number | undefined) ?? 0) + dt; env.position.y = y + Math.sin((env.userData.t as number) * 2) * 0.015; return !!env.parent; });
  s.look([0.1, 1.12, 1.7], 1.05, { pitch: 4, clear: 1 }); s.hush(); await s.pick([{ id: 'open', pic: 'so-letter', label: 'Open it', hot: true }]); sfx.zip();
  const card = s.make([B(0.4, 0.26, 0.008, 0, 0, 0, '#cdb6ee', { r: 0.008 }), B(0.37, 0.23, 0.004, 0, 0.015, 0.006, '#fffaf0', { r: 0.006 }), F('star', 0.09, 0.09, 0.012, -0.11, 0.135, 0.014, GOLD), F('heart', 0.085, 0.085, 0.012, 0, 0.13, 0.014, BERRY), F('moon', 0.085, 0.085, 0.012, 0.11, 0.13, 0.014, '#8f73c9', 16)], [0.1, 0.98, 1.742]); await s.tween(0.9, (k) => { const e = 1 - (1 - k) ** 3; card.position.y = 0.98 + e * 0.27; card.position.z = 1.742 + (k > 0.6 ? 0.05 : 0); }); sfx.sparkle(); s.g.fx.burst([0.1, 1.4, 1.8], { n: 18, up: 0.8, out: 0.6, size: 0.03 });
  await s.say('so-dot', 'You are welcome here. Every day, just as you are. Will you be our sister?', ['so-star', 'so-heart', 'so-moon'], 4.5); s.hush(); const a = await s.pick([{ id: 'yes', pic: 'so-heart', label: 'Yes!', hot: true }, { id: 'later', pic: 'so-moon', label: 'Not now' }]);
  s.g.drop(env); s.g.drop(card);
  if (a === 'later') { s.look([0.1, 1.05, 1.2], 2.3, { pitch: 8 }); await s.say('so-dot', 'No hurry at all. The letter keeps, and so does the cake.', ['cake', 'heart']); return false; }
  // Over the lawn and into everybody's arms.
  const gx = midOf('garden') + 1.4; const gz = 1.25; const row: [number, number][] = [[-0.75, -0.55], [-0.15, -0.8], [0.5, -0.75], [1.05, -0.3], [0.95, 0.35], [-0.7, 0.1]]; const all = GIRLS.map((id) => s.who(id));
  await s.blink(() => { all.forEach((q, i) => { q.stand(); q.put([gx + 0.4 + row[i]![0] * 1.25, gz - 0.35 + row[i]![1]], -70); q.doll.pose = i % 2 ? 'cheer' : 'wave'; }); s.put('so-dot', [gx + 2.1, gz - 0.9], -70, 'cheer'); me.put([midOf('garden') - 3.6, 1.75], 90); s.company([{ at: [gx - 0.75, 0, gz - 0.75], face: -40, pose: 'cheer' }, { at: [gx + 2.15, 0, gz + 0.1], face: -60, pose: 'cheer' }]); s.look([gx - 1.45, 1.35, 0.6], 4.6, { pitch: 9, wide: 6.2, ease: 20 }); }); dot.doll.pose = 'cheer';
  sfx.applause(); await s.wait(0.5); me.pace = 3.4; await s.walk(me, [gx + 0.15, gz + 0.1], 60); s.look([gx + 0.2, 1.05, gz - 0.2], 2.9, { pitch: 10, wide: 2.6 });
  all.forEach((q, i) => { q.go(s.p.grid, [gx + 0.15 + row[i]![0] * 0.72, gz + 0.02 + row[i]![1] * 0.62], () => { q.face(me.x, me.z); q.doll.pose = i % 2 ? 'cheer' : 'laugh'; }); }); await s.wait(0.9); me.doll.pose = 'cheer'; sfx.star(); s.confetti([gx, 2.1, gz], 90); await s.wait(0.6); s.confetti([gx + 0.4, 2.3, gz + 0.3], 70); await s.say('so-imani', 'She is ours! We are hers! Group hug!', ['s-hug', 'heart'], 2.6);
  // From here it counts, whatever she does next.
  const st = store.get(); store.set({ uni: { ...st.uni, sister: true }, owned: [...new Set([...st.owned, 'home:starlight', 'starlight-varsity'])] }); thanks('so:bid', 40); s.w.life.bump('starlight');
  sfx.shuffle(); const o = { ...store.me.outfit }; delete o.coat; delete o.dress; o.top = { id: 'starlight-sweatshirt', col: 0 }; o.bottom ??= { id: 'straight-jeans', col: 0 }; store.outfit(o); s.g.fx.burst([me.x, 1.0, me.z], { n: 30, up: 1, out: 0.7, size: 0.06, cols: ['#c9b3f2', '#fff6e4', '#f0bf55'] }); me.act('model', 2); await s.wait(0.8);
  await s.say('so-yuki', 'Your sweater. Star, heart, moon. It goes with everything, I checked.', ['so-signs', 'heart']);
  // A big sister of her choice.
  all.forEach((q, i) => { void s.walk(q, [gx + 0.35 + (i - 2.5) * 0.62, gz - 0.75 - (i % 2) * 0.12], 0).catch(() => {}); }); void s.walk(me, [gx + 0.35, gz + 0.35], 180).catch(() => {}); s.look([gx + 0.35, 1.0, gz - 0.4], 3.1, { pitch: 8, wide: 4.1 }); await s.say('so-dot', 'Everybody here gets a big sister. Whose door would you knock on?', ['heart', 'question']); s.hush();
  const id = (await s.pick(GIRLS.map((g) => ({ id: g, pic: host(g).pic, label: host(g).name })))) as Sis; big(id); const q = s.who(id); await s.walk(q, [gx + 0.85, gz + 0.3], -70); me.face(q.x, q.z); q.doll.pose = me.doll.pose = 'cheer'; s.confetti([gx + 0.6, 1.9, gz + 0.3], 50); s.look([gx + 0.6, 1.0, gz + 0.2], 2.2, { pitch: 7 });
  await s.say(id, BIG[id]!, ['heart', 'so-star']); await s.say('so-dot', 'Your own room is upstairs, the white door. The bed is made. I fluffed it twice.', ['key', 'heart']); return true;
}
/** Her big sister, kept with the other things she has done. */
export const big = (id?: Sis): Sis | null => { const l = store.get().done; const now = l.find((q) => q.startsWith('so:big:')); if (id) store.set({ done: [...l.filter((q) => q !== now), `so:big:${id}`] }); return (id ?? (now?.slice(7) as Sis | undefined)) ?? null; };
const BIG: Partial<Record<Sis, string>> = { 'so-tess': 'Yes! I already drew you a map of the best nap spots.', 'so-maeve': 'Me? But I am the youngest! I will grow into it by Friday.', 'so-priya': 'I accept. There will be cinnamon buns. Many.', 'so-bex': 'I wrote you a song while you were choosing. It is mostly your name.', 'so-imani': 'Good choice. Lesson one: we never dance alone.', 'so-yuki': 'Finally, somebody with my exact shoe opinions.' };
