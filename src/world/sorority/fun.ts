import { Color } from 'three';
import { sfx, tone } from '../../audio/sfx';
import { garment, type Outfit, type Slot } from '../../game/outfit';
import { MAX_PHOTOS } from '../../game/save';
import type { Part, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { StyleCtl } from '../../ui/sheets/style';
import { figure, Dancer, move } from '../club/moves';
import type { Person } from '../person';
import { C, F, L, S, snap, T, type View } from '../rides/kit';
import { midOf, onStairs, V } from './rooms';
import type { Stage } from './stage';
import { big, GIRLS, thanks } from './welcome';
import type { Sis } from './who';

const NAMES: Record<string, string> = { run: 'Stomp', step: 'Clap', kick: 'Kick', swing: 'Swing', spin: 'Turn', star: 'Jump', wave: 'Wave', glide: 'Glide', heart: 'Heart', shoulder: 'Shoulders' };
/** Little pictures of the moves, drawn from the moves themselves. */
const picOf = (id: string): string => { const k = `so-m-${id}`; art[k] ??= figure(move.get(id)!, '#b195e6', '#5d4b8f', '#5b3527'); return k; };
type Pose = Person['doll']['pose'];

// ---------- a photo of everybody on the stairs ----------
const ROWS: [number, number][] = [[0.1, -0.34], [0.13, 0.3], [0.27, -0.24], [0.33, 0.3], [0.47, -0.2], [0.52, 0.3], [0.66, 0]];
export async function photo(s: Stage, dressed = false): Promise<void> {
  const { me, w } = s; const first = big(); const order = [...GIRLS].sort((a, b) => (a === first ? -1 : b === first ? 1 : 0)); const all = [...order, 'so-dot' as Sis].map((id) => s.who(id));
  await s.blink(() => { s.free(); all.forEach((q, i) => s.step(q, ROWS[i]![0], ROWS[i]![1], 6)); me.put([1.15, 1.85], 6); s.company(['so-priya', 'so-maeve']); s.look([1.05, 1.42, 0.6], 3.6, { pitch: 5, wide: 3.2, slim: [3.3, 1.3], ease: 20 }); });
  await s.say('so-tess', dressed ? 'Everybody on the stairs! Gowns down, chins up!' : 'Find a step! Tall ones at the back, short ones wherever they like!', ['camera', 'laugh']); s.hush(); let pose: Pose = 'wave'; const set = (p: Pose): void => { pose = p; me.doll.pose = p; all.forEach((q, i) => { q.doll.pose = p === 'model' && i % 3 === 1 ? 'hold' : p; }); }; set('wave'); let n = 0;
  for (;;) {
    const l: [Pose, string, string][] = [['wave', 'hand', 'Wave'], ['cheer', 'cheer', 'Cheer'], ['laugh', 'laugh', 'Laugh'], ['model', 'so-gown', 'Fancy'], ['dance', 'cb-dance', 'Silly']];
    const id = await s.pick([...l.map(([k, pic, label]) => ({ id: k, pic, label, on: k === pose })), { id: 'snap', pic: 'camera', label: 'Photo', hot: true }, ...(n ? [{ id: 'done', pic: 'thumbs', label: 'Done' }] : [])]);
    if (id === 'done') break; if (id !== 'snap') { set(id as Pose); sfx.pop(); continue; }
    for (const k of [3, 2, 1]) { tone(500 + (3 - k) * 80, 500 + (3 - k) * 80, 0.12, 0.09, 'triangle'); await s.wait(0.42); }
    const v: View = { at: [1.05, 1.6, 0.6], tall: 3.4, wide: 2.7, pitch: 4 }; const url = snap(w, v); sfx.camera(); s.flash(); const st = store.get(); const full = st.album.length >= MAX_PHOTOS; if (!full) store.set({ album: [...st.album, url] }); w.life.shot([]); n++;
    const e = s.extra('so-photo', ''); e.innerHTML = '<img alt="Photo" style="width:100%;display:block;border-radius:6px">'; (e.firstChild as HTMLImageElement).src = url; thanks('so:photo'); await s.wait(1.9); e.remove(); await s.say('so-tess', full ? 'Beautiful! Your album is full, so we keep this one in our hearts.' : ['Somebody blinked. It was Dot. It is always Dot.', 'Frame it. Hang it. Name it.', 'Now THAT is a staircase.'][n % 3]!, full ? ['heart'] : ['photo', 'heart']); s.hush();
  }
}

// ---------- movie night ----------
interface Film { id: string; pic: string; name: string; glow: string[]; scenes: [string[], string][] }
const FILMS: Film[] = [
  { id: 'whale', pic: 'whale', name: 'The Whale Mail', glow: ['#7fb4ff', '#a7e0ff', '#ffe2a0'], scenes: [[['whale', 'letter'], 'A whale delivers letters. The ink runs.'], [['whale', 'day-rain'], 'A storm! One postcard is missing.'], [['t-crab', 'letter'], 'A crab knows everything. It wants a stamp.'], [['whale', 'so-house'], 'The postcard says: come home.'], [['whale', 'heart'], 'They all live at the lighthouse. The end.']] },
  { id: 'cat', pic: 'cat', name: 'Cat in Orbit', glow: ['#b9a5ff', '#ffc4e0', '#8ff0dc'], scenes: [[['cat', 'star'], 'A cat pushes a cup off a table. In space.'], [['cat', 'moon'], 'The cup never lands. The cat is furious.'], [['cat', 'fish'], 'A planet made of tuna. Finally.'], [['cat', 'sleep'], 'The cat sleeps through the big battle.'], [['cat', 'crown'], 'The cat is now queen of the moon.']] },
  { id: 'cake', pic: 'cake', name: 'The Last Slice', glow: ['#ffd38a', '#ffb3b3', '#fff0c4'], scenes: [[['cake', 'question'], 'One slice of cake is gone. Who was it?'], [['eyes', 'treat-cookie'], 'The butler has crumbs. Too easy.'], [['dog', 'eyes'], 'The dog looks at the ceiling.'], [['cake', 'wow'], 'There was a second cake all along!'], [['cake', 'heart'], 'It was the dog. They bake three more.']] },
];
const corn = (): Part[] => [{ s: 'cone', d: [0.1, 0.17, 0.145], p: [0, 0, 0], c: '#c9b3f2', n: 14 } as Part, ...Array.from({ length: 16 }, (_, i) => S(0.034, 0.03, 0.034, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i), 0.15 + (i % 3) * 0.014, Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), i % 3 ? '#fff6dc' : '#ffe6a0', 6))];
/** Everybody on the sofa, popcorn and one of three films. What the film shows glows over all of them. */
export async function movie(s: Stage): Promise<void> {
  const { me, w } = s; const x = midOf('living') - 0.75; const pals: Sis[] = ['so-maeve', 'so-bex', 'so-tess', 'so-priya']; const at: [number, number, number, number][] = [[-1.1, 0.53, -0.7, 22], [0.08, 0.53, -0.86, 0], [0.66, 0.53, -0.8, -12], [1.2, 0.53, -0.66, -24]];
  await s.blink(() => { s.time('night'); s.company(['so-tess', 'so-priya']); pals.forEach((id, i) => { const a = at[i]!; s.sit(id, [x + a[0], a[1], a[2]], a[3]); }); me.sit([x - 0.5, 0.53, -0.84], 6); s.sit('so-dot', [x - 2.17, 0.5, 0.06], 50); s.sit('so-yuki', [midOf('living') + 1.55, 0.48, -1.15], 10); s.look([x + 0.05, 1.0, -0.2], 3.1, { pitch: 9, wide: 4.9, slim: [3.25, x + 0.05], ease: 20 }); });
  const all = [...pals.map((id) => s.who(id)), s.who('so-yuki'), me]; const bowl = s.make(corn(), [x + 0.04, 0.29, 0.62]);
  await s.say('so-dot', 'Phones away, feet up. What are we watching?', ['day-movie', 'heart']); s.hush(); const id = await s.pick(FILMS.map((q) => ({ id: q.id, pic: q.pic, label: q.name }))); const film = FILMS.find((q) => q.id === id)!;
  const dim = film.glow.map((c) => `#${new Color(c).multiplyScalar(0.3).getHexString()}`); const glow = { at: V(x + 0.2, 1.5, 3.2), col: dim[0]!, r: 6 }; w.extraLamps.push(glow); let a = 0; s.each((dt) => { a += dt; if (a > 0.35) { a = 0; glow.col = dim[Math.floor(Math.random() * 3)]!; glow.r = 5.4 + Math.random() * 1.6; } return true; }); for (const q of all) q.doll.lookAt(V(x + 0.2, 1.5, 6)); sfx.whoosh();
  const box = s.extra('so-film', ''); let ate = 0;
  for (const [pics, text] of film.scenes) {
    box.innerHTML = pics.map((n) => `<span>${art[n] ?? ''}</span>`).join(''); [0, 0.12, 0.24].forEach((q, i) => tone(330 + i * 110, 340 + i * 110, 0.3, 0.05, 'triangle', q)); await s.say(null, text, [], 2.2);
    const r = await s.pick([{ id: 'corn', pic: 't-popcorn', label: 'Popcorn' }, { id: 'laugh', pic: 'laugh', label: 'Laugh' }, { id: 'gasp', pic: 'wow', label: 'Gasp' }, { id: 'hug', pic: 's-hug', label: 'Snuggle' }]);
    if (r === 'corn') { ate++; sfx.munch(); s.g.fx.jump(bowl, 0.25); s.g.fx.burst([x + 0.04, 0.55, 0.62], { n: 14, up: 1.8, out: 0.7, size: 0.05, cols: ['#fff6dc', '#ffe6a0'] }); } else if (r === 'laugh') { sfx.giggle(); all.forEach((q) => w.say(q, ['laugh'], 1)); } else if (r === 'gasp') { tone(420, 780, 0.35, 0.1, 'sine'); w.say(me, ['wow'], 1.2); w.say(all[1]!, ['wow'], 1.2); } else { sfx.purr(); w.say(me, ['heart'], 1.4); w.say(all[0]!, ['heart'], 1.4); me.doll.group.rotation.z = 0.1; void s.wait(1.1).then(() => { me.doll.group.rotation.z = 0; }).catch(() => { me.doll.group.rotation.z = 0; }); } await s.wait(1.1);
  }
  box.remove(); w.extraLamps.length = 0; for (const q of all) q.doll.lookAt(null); for (const q of [all[0]!, all[2]!, all[4]!]) w.say(q, ['sleep'], 3); await s.say('so-dot', ate > 2 ? 'The popcorn is gone. The movie was also nice.' : 'Three of you are asleep. I will tell you the ending at breakfast.', ['moon', 'heart']); thanks('so:movie');
}

// ---------- a step dance they make up themselves ----------
const STEPS = ['run', 'step', 'kick', 'swing', 'star', 'spin'];
export async function steps(s: Stage): Promise<void> {
  const { me } = s; const x = midOf('garden') + 0.9; const crew: Sis[] = ['so-imani', 'so-priya', 'so-bex', 'so-tess', 'so-maeve', 'so-yuki']; const spot: [number, number][] = [[-0.98, 0.95], [0.98, 0.95], [-1.5, 0.0], [-0.5, 0.0], [0.5, 0.0], [1.5, 0.0]];
  await s.blink(() => { crew.forEach((id, i) => s.put(id, [x + spot[i]![0], 0.35 + spot[i]![1]], 0)); me.put([x, 1.35], 0); s.company(['so-priya', 'so-maeve']); s.sit('so-dot', [midOf('garden') + 0.9, 1.14, -1.95], 0); s.look([x, 1.15, 0.6], 3.4, { pitch: 11, wide: 4.2, ease: 20 }); });
  await s.say('so-imani', 'Four moves. You choose, we all do them. Our dance, brand new.', ['so-step', 'star']);
  const all = [me, ...crew.map((id) => s.who(id))]; const d = all.map((q, i) => { const k = new Dancer(); k.lag = i * 0.012; q.doll.tune = k.tune; q.doll.pose = 'idle'; return k; }); let beat = 0; let last = -1; let loud = false; let now = '';
  s.each((dt) => { beat += dt * 2.05; d.forEach((k) => k.step(dt, beat)); all.forEach((q, i) => { q.doll.group.rotation.y = d[i]!.turned * Math.PI * 2; }); const b = Math.floor(beat * 2); if (b !== last) { last = b; const down = b % 2 === 0; if (now) { if (down) { tone(120, 55, 0.14, 0.2, 'sine'); tone(210, 90, 0.05, 0.09, 'square'); } else if (now === 'step' || now === 'star') tone(1900, 900, 0.04, 0.09, 'square'); else if (b % 4 === 1) tone(1400, 800, 0.03, 0.06, 'square'); if (loud && b % 8 === 0) s.g.fx.burst([x, 0.1, 1.4], { n: 8, up: 0.9, out: 1.8, size: 0.05, cols: ['#e8dcc6', '#fff6e4'] }); } } return true; });
  const l: string[] = [];
  try {
    while (l.length < 4) { s.hush(); s.dots(l.map(picOf), 4); const id = await s.pick(STEPS.map((k) => ({ id: k, pic: picOf(k), label: NAMES[k]! }))); l.push(id); s.dots(l.map(picOf), 4); now = id; d[0]!.go(id); d[1]!.go(id); await s.wait(1.95); now = ''; d[0]!.stop(); d[1]!.stop(); }
    await s.say('so-imani', 'Now everybody. Loud feet. Five, six, seven, go!', ['cb-group', 'star'], 2.2); s.hush(); loud = true;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { now = l[i]!; s.dots(l.slice(0, i).map(picOf), 4); d.forEach((k) => k.go(now)); await s.wait(1.95); }
    now = ''; s.noDots(); d.forEach((k) => k.stop()); s.pose(all, 'cheer'); all.forEach((q) => { q.doll.tune = null; }); s.confetti([x, 2, 1], 70); sfx.applause(); await s.say('so-dot', new Set(l).size === 1 ? 'One move, eight times. My new favorite. I could follow it.' : 'The whole porch shook. Do it again, I was holding tea.', ['cheer', 'laugh']); thanks('so:step');
  } finally { for (const q of all) q.doll.tune = null; }
}

// ---------- the formal ----------
const g = (id: string, col = 0): { id: string; col: number } => ({ id, col });
const GOWNS: Partial<Record<Sis, Outfit>> = {
  'so-tess': { dress: g('velvet-midi', 2), shoes: g('strappy-heels'), jewelry: g('statement-drops') }, 'so-maeve': { dress: g('tulle-dress', 1), shoes: g('high-tops', 1), glasses: g('study-glasses', 1), clip: g('star-clips') }, 'so-priya': { dress: g('column-gown', 5), shoes: g('strappy-heels'), jewelry: g('chandelier-earrings') },
  'so-bex': { dress: g('ball-gown', 2), shoes: g('strappy-heels', 3), jewelry: g('big-hoops') }, 'so-imani': { dress: g('wide-jumpsuit', 0), shoes: g('strappy-heels', 1), jewelry: g('statement-drops') }, 'so-yuki': { dress: g('comet-column', 2), shoes: g('comet-heels', 1), jewelry: g('comet-earrings') }, 'so-dot': { dress: g('capelet-gown', 3), shoes: g('ballet-flats', 0), glasses: g('chain-glasses'), jewelry: g('pearl-necklace') },
};
const lantern = (x: number, y: number, z: number, c: string): Part[] => [L([[0, 0], [0.1, 0.02], [0.14, 0.12], [0.1, 0.22], [0, 0.24]], c, 12, { p: [x, y, z], g: 'glow' }), C(0.05, 0.02, x, y + 0.235, z, '#8f73c9', 8)];
/** Getting ready together, down the stairs, and out under the lights. */
export async function formal(s: Stage): Promise<void> {
  const { me, w } = s; const all = [...GIRLS, 'so-dot' as Sis]; const mid = midOf('dressing'); const front: Vec3 = [mid - 0.9, 1.05, -0.4];
  await s.say('so-yuki', 'Tonight we dress up and dance in the garden. Come up!', ['so-gown', 'cb-dance']);
  // Yuki lends her a gown for the evening, unless she came in one. Everything on the rail may be tried, and nothing has to be bought.
  const own = store.me.outfit; let mine: Outfit = garment.get(own.dress?.id ?? '')?.styles.includes('evening') ? own : { dress: g('ball-gown', 4), shoes: g('strappy-heels'), jewelry: g('statement-drops'), ...(own.glasses ? { glasses: own.glasses } : {}) };
  let open = false; void w.blink(() => { void s.lend(mine); me.put([mid - 1.0, -1.05], 180); s.company(['so-priya', 'so-maeve']); s.dressUp(); s.put('so-yuki', [mid + 0.1, -0.5], -60); s.put('so-maeve', [mid - 2.3, -0.9], 170); s.put('so-imani', [mid - 2.6, 0.3], 60); s.put('so-bex', [mid + 1.7, 0.75], -50); s.look(front, 2.5, { pitch: 9, wide: 2.8, ease: 20 }); }).then(() => { open = true; }); for (const id of all) await s.dress(id, GOWNS[id]!); while (!open) await s.wait(0.1); await s.wait(0.2);
  await s.say('so-yuki', 'Wear what makes you feel like a lamp. A good lamp.', ['hanger', 'laugh']);
  const sheet = async (slot: Slot): Promise<void> => { w.sheet('style', { who: me, look: store.me.look, start: mine, slot, ...(slot === 'dress' ? { style: 'evening' } : {}), done: (o) => { if (o) mine = o; if (s.on) void s.lend(mine); } } satisfies StyleCtl); let shown = false; await s.promise<void>((done) => { s.each(() => { if (w.busy) { shown = true; return true; } if (!shown) return true; done(); return false; }); }); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => true }; w.pins.root.classList.add('hush'); me.put([mid - 1.0, -1.05], 180); s.look(front, 2.5, { pitch: 9, wide: 2.8 }); w.hidePins(false); };
  for (let n = 0; ;) { s.hush(); const id = await s.pick([{ id: 'dress', pic: 'so-gown', label: 'Dress' }, { id: 'shoes', pic: 'shoe', label: 'Shoes' }, { id: 'jewelry', pic: 'k-gem', label: 'Sparkle' }, { id: 'turn', pic: 'cb-dance', label: 'Twirl' }, { id: 'ready', pic: 'so-star', label: 'Ready', hot: true }]); if (id === 'ready') break; if (id !== 'turn') { await sheet(id as Slot); s.pose([s.who('so-yuki'), s.who('so-bex')], 'cheer'); s.who('so-yuki').act('cheer', 1.4); s.who('so-bex').act('cheer', 1.4); sfx.sparkle(); continue; } n++; sfx.whoosh(); await s.tween(1.1, (k) => { me.faceAngle(180 + 360 * k * k * (3 - 2 * k)); }); await s.say('so-bex', ['Oh, that TWIRLS.', 'Again. For science.', 'I would write a song about this. I am writing it now.'][n % 3]!, ['wow', 'heart']); }
  // Down the stairs, with everybody looking up.
  await s.blink(() => { s.time('night'); const at: [number, number, number][] = [[-0.95, 0.9, 22], [-1.5, 0.6, 26], [-2.05, 0.95, 28], [2.55, 1.4, -24], [-0.35, 1.1, 18], [-2.6, 1.3, 34]]; const up = s.w.cam.aspect < 0.8; if (up) at.splice(0, 5, [-0.95, 0.9, 22], [2.45, 1.4, -24], [0, 1.1, 18], [-2.05, 0.95, 28], [-1.5, 0.6, 26]); /* there her friends stand closest to her */ GIRLS.forEach((id, i) => s.put(id, [at[i]![0], at[i]![1]], at[i]![2])); s.put('so-dot', [up ? 0.58 : 0.25, 1.0], 30); const t = onStairs(1); me.sit(t.at, t.face + 180); me.doll.seated = false; me.doll.pose = 'idle'; s.look([0.4, 1.78, 0.2], 4.7, { pitch: 6, wide: 4.6, slim: [3.2, 1.26], ease: 20 }); w.extraLamps.push({ at: V(1.2, 3.2, 1.4), col: '#4a3c22', r: 5 }); });
  const folk = all.map((id) => s.who(id)); for (const q of folk) q.doll.lookAt(V(1.3, 2.0, 2.4)); [523, 659, 784, 1047].forEach((q, i) => tone(q, q, 0.5, 0.06, 'triangle', i * 0.16)); await s.climb([me], false); for (const q of folk) q.doll.lookAt(null); s.pose(folk, 'cheer'); me.put([1.35, 1.5], 0); me.doll.pose = 'model'; sfx.applause(); s.confetti([1.2, 2.2, 1.2], 40); await s.say('so-dot', 'Look at you. I need my other glasses. The crying ones.', ['wow', 'heart']);
  await photo(s, true);
  // The ball, under the string lights.
  const x = midOf('garden') + 0.9; const up = w.cam.aspect < 0.8; const spot: [number, number][] = up ? /* two rows, so everybody is in an upright picture */ [[-0.72, 0.42], [0.72, 0.42], [-1.36, 0.2], [1.36, 0.2], [-0.4, -0.55], [0.4, -0.55], [-1.12, -0.6]] : [[-0.8, 0.4], [0.8, 0.4], [-1.5, 0.02], [1.5, 0.02], [-2.15, -0.3], [2.15, -0.3], [-0.36, -0.7]]; const moves = ['glide', 'wave', 'swing', 'spin', 'heart', 'shoulder']; const list: Person[] = [me, ...folk]; let beat = 0; const d = list.map((q, i) => { const k = new Dancer(); k.lag = i * 0.05; return { q, k }; });
  await s.blink(() => { folk.forEach((q, i) => q.put([x + spot[i]![0], 0.8 + spot[i]![1]], 0)); me.put([x, 1.5], 0); s.make([...lantern(-1.75, 0, -1.35, '#ffe2a0'), ...lantern(1.75, 0, -1.35, '#ffe2a0'), ...[-1.9, -0.95, 0, 0.95, 1.9].flatMap((q, i) => [T(0.004, [[q, 2.62 - Math.abs(i - 2) * 0.05, -0.2], [q, 2.3, -0.2]], '#5b5348', 0), ...lantern(q, 2.06, -0.2, i % 2 ? '#e3d2ff' : '#ffe2a0')])], [x, 0, 0.4]); w.extraLamps.length = 0; w.extraLamps.push({ at: V(x - 1.6, 2.4, 1.2), col: '#4a3a22', r: 5 }, { at: V(x + 1.6, 2.4, 1.2), col: '#3c3050', r: 5 }); d.forEach(({ q, k }) => { q.doll.tune = k.tune; k.go('step'); }); s.look([x, 1.2, 0.7], 3.6, { pitch: 9, wide: 5.2, slim: [3.7, x], ease: 20 }); });
  const tune = [0, 4, 7, 11, 9, 7, 4, 2]; let last = -1; s.each((dt) => { beat += dt * 1.55; for (const { q, k } of d) { k.step(dt, beat); q.doll.group.rotation.y = k.turned * Math.PI * 2; } const b = Math.floor(beat); if (b !== last) { last = b; const h = 440 * 2 ** ((60 + tune[b % 8]! + (Math.floor(b / 8) % 2 ? 5 : 0) - 69) / 12); tone(h, h, 0.7, 0.05, 'triangle'); if (b % 3 === 0) tone(h / 2, h / 2, 1.1, 0.06, 'sine'); } return true; });
  try {
    await s.say('so-imani', 'You lead. We follow. The moon keeps time.', ['cb-dance', 'moon']); let now = 'step';
    for (let n = 0; ; n++) { s.hush(); const id = await s.pick([...moves.map((k) => ({ id: k, pic: picOf(k), label: NAMES[k]!, on: k === now })), ...(n > 1 ? [{ id: 'end', pic: 'so-moon', label: 'Good night', hot: true }] : [])]); if (id === 'end') break; now = id; d.forEach(({ k }) => k.go(id)); s.g.fx.burst([x, 2.2, 1], { n: 16, up: 0.3, out: 1.8, fall: 0.3, secs: 2, size: 0.05, cols: ['#ffe2a0', '#e3d2ff', '#fff'] }); sfx.sparkle(); await s.wait(0.9); if (n === 2) thanks('so:formal', 20); }
  } finally { for (const { q } of d) q.doll.tune = null; }
  thanks('so:formal', 20); s.pose(list, 'wave'); await s.say('so-dot', 'Shoes off, tea on. Best night of the year. I say that every year.', ['moon', 'heart']);
}

// ---------- the porch through the year ----------
export const PORCH: [string, string, string][] = [['spring', 't-flowers', 'Flowers'], ['summer', 'so-lantern', 'Lanterns'], ['autumn', 'i-pumpkin', 'Pumpkins'], ['winter', 'snowman', 'Snow'], ['none', 'd-away', 'Plain']];
const px = 0.9; const along = (n: number, f: (x: number, i: number) => Part[]): Part[] => Array.from({ length: n }, (_, i) => f(-1.62 + 3.24 * i / (n - 1), i)).flat(); const sag = (x: number): number => 2.36 - 0.2 * Math.abs(Math.sin((x + 1.62) / 1.08 * Math.PI));
export function porchParts(id: string): Part[] {
  const Y = 0.3; const front = 0.72;
  if (id === 'spring') return [...along(22, (x, i) => [S(0.09, 0.08, 0.08, x, sag(x) - 0.06, front, i % 2 ? '#8fae7a' : '#7d9a68', 7), S(0.055, 0.055, 0.055, x + 0.03, sag(x) - 0.02, front + 0.07, ['#f2b8cf', '#fff6e6', '#f3cf72', '#c9b3f2'][i % 4]!, 7)]), ...[-1.35, 1.35].flatMap((x) => [C(0.16, 0.24, x, Y, 0.35, '#c9b3f2', 12), ...Array.from({ length: 7 }, (_, i) => S(0.07, 0.07, 0.07, x + Math.sin(i * 2.4) * 0.12, Y + 0.24 + (i % 3) * 0.08, 0.35 + Math.cos(i * 2.4) * 0.1, ['#f3cf72', '#f2b8cf', '#fff6e6'][i % 3]!, 7))])];
  if (id === 'summer') return [...along(7, (x, i) => [T(0.005, [[x, 2.42, front], [x, 2.2 - (i % 2) * 0.12, front]], '#5b5348', 0), ...lantern(x, 1.96 - (i % 2) * 0.12, front, ['#ffd38a', '#e3d2ff', '#ffc4d6'][i % 3]!)]), ...[-1.35, 1.35].flatMap((x) => [C(0.1, 0.3, x, Y, 0.35, '#fff6e6', 10), C(0.05, 0.12, x, Y + 0.3, 0.35, '#ffe2a0', 8, { g: 'glow' })])];
  if (id === 'autumn') return [...along(16, (x, i) => [S(0.075, 0.125, 0.03, x, sag(x) - 0.16, front, ['#d9763a', '#e8b04a', '#a8482a'][i % 3]!, 8, { e: [0, 0, -30 + (i % 5) * 15] }), S(0.06, 0.1, 0.03, x + 0.09, sag(x) - 0.1, front - 0.02, ['#e8b04a', '#a8482a', '#c98a3a'][i % 3]!, 8, { e: [0, 0, 40 - (i % 4) * 18] })]), ...([[-1.4, 0.2, 0.35], [-1.05, 0.13, 0.5], [1.4, 0.22, 0.32], [1.05, 0.14, 0.52], [1.3, 0.1, 0.6]] as const).flatMap(([x, r, z], i) => [S(r, r * 0.8, r, x, Y, z, i % 2 ? '#f6ead2' : '#e58a3c', 12), ...[-1, 1].map((k) => S(r * 0.7, r * 0.8, r * 0.98, x + k * r * 0.42, Y, z, i % 2 ? '#efdfc0' : '#dc7c2f', 10)), C(r * 0.12, r * 0.4, x, Y + r * 1.55, z, '#7d8a4c', 6)])];
  if (id === 'winter') return [...along(26, (x, i) => [S(0.085, 0.075, 0.08, x, sag(x) - 0.06, front, i % 2 ? '#5f7f5c' : '#71906a', 7), ...(i % 3 === 0 ? [S(0.035, 0.035, 0.035, x, sag(x) - 0.03, front + 0.08, i % 2 ? '#e8b04a' : '#fff0c4', 6, { g: 'glow' })] : [])]), ...along(13, (x, i) => [F('star', 0.13, 0.13, 0.02, x, 2.0 - (i % 2) * 0.16, front, '#ffffff', 1)]), S(0.22, 0.2, 0.22, 1.35, Y, 0.35, '#fffdfb', 12), S(0.15, 0.14, 0.15, 1.35, Y + 0.34, 0.35, '#fffdfb', 12), { s: 'cone', d: [0.02, 0.1], p: [1.35, Y + 0.48, 0.49], c: '#e58a3c', n: 6, e: [90, 0, 0] } as Part, S(0.016, 0.016, 0.016, 1.3, Y + 0.51, 0.49, '#3b2350', 5), S(0.016, 0.016, 0.016, 1.4, Y + 0.51, 0.49, '#3b2350', 5), C(0.17, 0.04, 1.35, Y + 0.33, 0.35, '#8f73c9', 12)];
  return [];
}
export const PORCH_AT: Vec3 = [midOf('garden') + px, 0, -1.95];
export const porchNow = (): string => store.get().done.find((q) => q.startsWith('so:porch:'))?.slice(9) ?? 'none';
export async function porch(s: Stage, show: (id: string) => void): Promise<void> {
  const { me } = s; const x = midOf('garden') + px; await s.blink(() => { me.put([x - 2.0, 0.1], 115); s.put('so-imani', [x + 2.05, 0.1], -80); s.look([x, 1.35, -1], 3.7, { pitch: 6, wide: 4.9, ease: 20 }); }); await s.say('so-imani', 'What time of year is the porch today? It can disagree with the weather.', ['so-porch', 'laugh']);
  for (let n = 0; ; n++) { s.hush(); const id = await s.pick([...PORCH.map(([k, pic, label]) => ({ id: k, pic, label, on: k === porchNow() })), ...(n ? [{ id: 'done', pic: 'thumbs', label: 'Done', hot: true }] : [])]); if (id === 'done') break; store.set({ done: [...store.get().done.filter((q) => !q.startsWith('so:porch:')), `so:porch:${id}`] }); show(id); sfx.sparkle(); s.g.fx.burst([x, 2.3, -1], { n: 30, up: 0.6, out: 1.8, fall: 0.8, secs: 1.6, size: 0.06 }); await s.wait(0.4); if (id !== 'none') thanks('so:porch'); }
  me.act('cheer', 1.6); await s.say('so-imani', 'Now the swing wants to be sat on. Listen.', ['heart']);
}
