import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { dateOf, dressFor, hash, lookOf as faceOf } from '../game/friends';
import { kit } from '../game/guys';
import type { Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import type { NeighbourDef, Part, Vec3 } from '../game/types';
import { store } from '../store';
import { clothesOf, lookOf } from '../world/crew';
import { healed } from '../world/healed';
import { elevator, locker, party, present, thin } from '../world/hospital';
import type { Person } from '../world/person';
import type { PetActor } from '../world/pet';
import { Play } from '../world/play';
import { Hud, type Knob } from '../world/rides/kit';
import type { PlaceCode } from '../world/world';

type Care = 'flowers' | 'pillow' | 'soup' | 'cards' | 'story' | 'cast' | 'curtain' | 'dog';
const CARE: Record<Care, [pic: string, label: string]> = { flowers: ['hp-flowers', 'Flowers'], pillow: ['hp-pillow', 'Pillow'], soup: ['hp-soup', 'Soup'], cards: ['hp-cards', 'Cards'], story: ['hp-story', 'Story'], cast: ['hp-cast', 'Sign it'], curtain: ['hp-curtain', 'Sun'], dog: ['hp-dog', 'Dog visit'] };
const BEDS = [-6.4, -3.2, 0, 3.2, 6.4]; const Z = -4; const SEAT = 0.64;
const pick = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const mix = <T>(l: readonly T[]): T[] => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const GUY = { guy: 1, fringe: 3, lash: 0 };
/** Who may lie here, nearly well, and the silly reason why. */
interface Patient { look: Partial<Look>; wear: Outfit; why: string[]; k?: number }
const P = (look: Partial<Look>, wear: string[], why: string[], k?: number): Patient => ({ look, wear: kit(wear), why, k });
const PATIENTS: Patient[] = [
  P({ skin: 5, hair: 3, tex: 1, hairCol: 21, eyeCol: 7, eye: 4, shape: 6 }, ['cardigan-set:0', 'pleated-trousers:0', 'fluffy-slippers:0', 'reading-glasses:0'], ['yarn', 'cat', 'laugh']),
  P({ skin: 11, hair: 14, tex: 3, hairCol: 1, eyeCol: 1, eye: 5 }, ['star-hoodie:0', 'leggings:0', 'fluffy-slippers:0'], ['finger', 'hp-robot', 'laugh'], 0.76),
  P({ ...GUY, skin: 1, hair: 0, tex: 0, hairCol: 9, eyeCol: 5, freckles: 2 }, ['rugby-shirt:0', 'track-pants:0', 'slides:0'], ['yum', 'yum', 'yum', 'ouch']),
  P({ ...GUY, skin: 8, hair: 2, tex: 2, hairCol: 1, eyeCol: 2, shape: 0 }, ['graphic-sweatshirt:1', 'baggy-joggers:0', 'slides:0'], ['t-paint', 'salonHair', 'laugh'], 0.8),
  P({ skin: 2, hair: 6, tex: 0, hairCol: 2, eyeCol: 2, eye: 3 }, ['polo-sweater:1', 'linen-trousers:0', 'fluffy-slippers:0'], ['nose', 'flower', 'achoo!']),
  P({ skin: 13, hair: 0, tex: 3, hairCol: 1, eyeCol: 1, lipCol: 4 }, ['turtleneck:2', 'wide-trousers:0', 'fluffy-slippers:0', 'big-hoops:0'], ['sun', 'nose', 'laugh']),
  P({ ...GUY, skin: 3, hair: 4, tex: 1, hairCol: 21, eyeCol: 6, beard: 3, shape: 4 }, ['cable-sweater:0', 'corduroy-trousers:0', 'slim-loafers:0'], ['music', 'music', 'silly'])];
/** The one with the finest cast in town: a new move on the dance floor. */
const DANCER = P({ skin: 7, hair: 10, tex: 2, hairCol: 3, eyeCol: 3, lash: 3, mouth: 1 }, ['ballet-wrap:0', 'leggings:1', 'ballet-flats:0'], ['dance', 'shoe', 'ouch', 'laugh']);
const folk = import.meta.glob<NeighbourDef>('../data/people/*.json', { import: 'default' });

const ball = (d: Vec3, p: Vec3, c: string, n = 9): Part => ({ s: 'ball', d, p, c, n });
const VASE: Part[] = [{ s: 'cyl', d: [0.05, 0.15], c: '#e6f0ea', n: 14, r: 0.02 }];
const BOUQUET: Part[] = [...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4; const r = 0.1 * Math.sqrt(i / 9); return ball([0.045, 0.038, 0.045], [Math.sin(a) * r, 0.25 - r * 0.3, Math.cos(a) * r], ['#e8807f', '#fffaf4', '#f6cf6e', '#f7b8b4'][i % 4]!); }), ball([0.09, 0.06, 0.09], [0, 0.16, 0], '#7fb77a')];
const TRAY: Part[] = [{ s: 'box', d: [0.5, 0.03, 0.32], c: '#c99a6c', r: 0.012 }, { s: 'cyl', d: [0.07, 0.07, 0.1], p: [-0.08, 0.03, 0], c: '#fffaf4', n: 18 }, { s: 'cyl', d: [0.088, 0.008], p: [-0.08, 0.09, 0], c: '#f0a24c', n: 18 }, { s: 'cyl', d: [0.035, 0.07, 0.045], p: [0.14, 0.03, 0.02], c: '#a9c4a7', n: 14 }, ball([0.02, 0.01, 0.02], [-0.06, 0.098, 0.02], '#7fb77a', 6), ball([0.018, 0.01, 0.018], [-0.11, 0.098, -0.02], '#ffe08a', 6)];
const PLUMP: Part[] = [{ s: 'box', d: [0.62, 0.42, 0.2], c: '#fffaf4', r: 0.1 }];
const BOOK: Part[] = [-1, 1].flatMap((x): Part[] => [{ s: 'box', d: [0.17, 0.014, 0.23], p: [x * 0.084, 0, 0], e: [0, 0, x * 14], c: '#e8807f', r: 0 }, { s: 'box', d: [0.155, 0.018, 0.21], p: [x * 0.08, 0.014, 0], e: [0, 0, x * 14], c: '#fff8ea', r: 0 }]);
/** What is on the front of the three cards: a heart, a cat, a star. */
const FRONT: Part[][] = [[{ s: 'flat', shape: 'heart', d: [0.11, 0.1, 0.01], p: [0, 0, 0.012], c: '#e5484d' }], [{ s: 'ball', d: [0.052, 0.045, 0.01], p: [0, -0.01, 0.01], c: '#ff9a5c', n: 14 }, { s: 'cone', d: [0.02, 0.045], p: [-0.032, 0.02, 0.008], e: [0, 0, 18], c: '#ff9a5c', n: 6 }, { s: 'cone', d: [0.02, 0.045], p: [0.032, 0.02, 0.008], e: [0, 0, -18], c: '#ff9a5c', n: 6 }, { s: 'ball', d: [0.007, 0.01, 0.005], p: [0.019, 0, 0.02], c: 'ink', n: 6, mir: 'x' }], [{ s: 'flat', shape: 'star', d: [0.065, 0.065, 0.01], p: [0, 0, 0.012], c: '#ffc93f' }]];
const CARD = (c: string): Part[] => [{ s: 'box', d: [0.19, 0.27, 0.012], c: '#fffaf4', r: 0.005 }, { s: 'box', d: [0.15, 0.23, 0.014], p: [0, 0.02, -0.002], c, r: 0 }];
const FOOT: Part[] = [{ s: 'box', d: [0.5, 0.12, 0.42], c: '#fffaf4', r: 0.06 }, { s: 'cap', d: [0.085, 0.4], p: [0, 0.18, -0.26], e: [90, 0, 0], c: '#f7b8c8', n: 16 }, { s: 'box', d: [0.19, 0.3, 0.15], p: [0, 0.08, 0.1], e: [-8, 0, 0], c: '#f7b8c8', r: 0.07 }, { s: 'torus', d: [0.088, 0.014], p: [0, 0.18, -0.2], c: '#fffaf4', n: 18 }, { s: 'torus', d: [0.088, 0.014], p: [0, 0.18, -0.12], c: '#e8807f', n: 18 }, ...[-0.066, -0.03, 0.002, 0.032, 0.06].map((x, i): Part => ball([i ? 0.018 : 0.025, i ? 0.024 : 0.032, 0.026], [x, 0.385 - i * 0.006, 0.075], '#c98a62', 8))];
const STAMP: Record<string, Part[]> = { heart: [{ s: 'flat', shape: 'heart', d: [0.085, 0.08, 0.014], c: '#e5484d' }], star: [{ s: 'flat', shape: 'star', d: [0.05, 0.05, 0.014], c: '#ffc93f' }], flower: [...[0, 1, 2, 3, 4].map((i): Part => ball([0.022, 0.022, 0.008], [Math.sin(i * 1.257) * 0.028, Math.cos(i * 1.257) * 0.028, 0], '#8f7fe0', 7)), ball([0.016, 0.016, 0.012], [0, 0, 0.002], '#ffd95e', 7)] };
const WHEEL = (c: string, c2: string): Part[] => [{ s: 'box', d: [0.5, 0.07, 0.46], p: [0, 0.4, 0], c, r: 0.03 }, { s: 'box', d: [0.5, 0.5, 0.07], p: [0, 0.46, -0.24], c, r: 0.03, e: [-6, 0, 0] }, ...[-1, 1].flatMap((x): Part[] => [{ s: 'torus', d: [0.29, 0.024], p: [x * 0.31, 0.31, -0.08], e: [0, 90, 0], c: '#5a5560', n: 26 }, { s: 'torus', d: [0.26, 0.01], p: [x * 0.335, 0.31, -0.08], e: [0, 90, 0], c: c2, n: 22 }, { s: 'cyl', d: [0.05, 0.05], p: [x * 0.29, 0.31, -0.08], e: [0, 0, 90], c: c2, n: 10 }, { s: 'torus', d: [0.075, 0.02], p: [x * 0.22, 0.095, 0.34], e: [0, 90, 0], c: '#5a5560', n: 12 }, { s: 'box', d: [0.05, 0.05, 0.36], p: [x * 0.27, 0.62, -0.03], c: '#c99a6c', r: 0.02 }, { s: 'tube', d: [0.014], pts: [[x * 0.24, 0.9, -0.36], [x * 0.24, 0.84, -0.27], [x * 0.25, 0.42, -0.23], [x * 0.24, 0.16, 0.3], [x * 0.14, 0.1, 0.46]], c: '#d3ab6e', n: 10 }, ...[0, 1, 2, 3].map((i): Part => { const a = i * 0.785 + 0.3; return { s: 'tube', d: [0.007], pts: [[x * 0.32, 0.31 - 0.27 * Math.cos(a), -0.08 - 0.27 * Math.sin(a)], [x * 0.32, 0.31 + 0.27 * Math.cos(a), -0.08 + 0.27 * Math.sin(a)]], c: '#e6e0d8', n: 4 }; })]), { s: 'box', d: [0.34, 0.02, 0.14], p: [0, 0.1, 0.5], c: '#5a5560', r: 0.01 }];

const code: PlaceCode = (w, p) => {
  let at = -1; const g = new Play(w, p); const { fx } = g; const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone()); elevator(w, p, g, 'lift'); locker(w, p, g, 'locker'); party(w, p, g); thin(w, p, (q) => at >= 0 && q.z > -2 && Math.abs(q.x - BEDS[at]!) < 2.4);
  const day = dateOf(); const done = new Set<number>(); let paid = false; let acting = false;
  const beds = BEDS.map((x, i) => ({ x, i, who: null as Person | null, why: [] as string[], wish: 'pillow' as Care, things: [] as THREE.Object3D[], pillow: null as THREE.Object3D | null }));
  const foot = g.make(FOOT); foot.position.set(BEDS[3]! + 0.24, SEAT + 0.08, Z + 1.8); foot.rotation.y = 0.3; let stamps = 0;
  const wishes = mix(['flowers', 'pillow', 'soup', 'cards', 'story', 'dog'] as Care[]); beds.forEach((b, i) => { b.wish = i === 2 ? 'curtain' : i === 3 ? 'cast' : wishes[i]!; });

  // ---------- who is here today: people of all kinds, and one neighbor she knows ----------
  const lay = (i: number, q: Patient): void => { const b = beds[i]!; b.why = q.why; g.join(q.look, q.wear, [b.x, Z + 0.7], 0, (n) => { b.who = n; if (q.k) n.doll.group.scale.setScalar(q.k); n.sit([b.x, SEAT + (q.k ? 0.04 : 0), Z + 0.66], 0); }); };
  const guests = mix(PATIENTS); lay(0, guests[0]!); lay(2, guests[1]!); lay(3, DANCER); lay(4, guests[2]!);
  void (async () => {
    const s = store.get(); const list = Object.keys(folk).filter((f) => !/carmen|ruth/.test(f)); const known = list.filter((f) => s.friends[f.slice(f.lastIndexOf('/') + 1, -5)]); const from = known.length ? known : list;
    const d = await folk[from[hash(`${day}ward`) % from.length]!]!(); if (w.place !== p) return; lay(1, { look: faceOf(d, day), wear: dressFor(d, s.season, 'home', undefined, day), why: pick([['hello', 'laugh', 'ouch'], ['hp-doctor', 'you!', 'heart'], ['yum', 'yum', 'silly']]) });
  })().catch(() => { /* not on this device: that bed stays free */ });
  const pin = (i: number): void => { const t = p.def.taps.find((q) => q.id === `bed${i + 1}`)!; p.tap({ ...t, icon: done.has(i) ? 'heart' : CARE[beds[i]!.wish][0] }); }; beds.forEach((_, i) => pin(i));

  // ---------- the curtains of the middle bed are still closed ----------
  const drapes = ['curtain-l', 'curtain-r'].map((id) => p.built.props.get(id)); let shut = 1; let open = 1; const home = drapes.map((o) => o?.position.x ?? 0);
  p.each((dt) => { if (Math.abs(open - shut) < 0.001) return; shut += (open - shut) * (1 - Math.exp(-dt * 4)); drapes.forEach((o, i) => { if (!o) return; o.scale.x = 0.36 + 0.64 * shut; o.position.x = home[i]! + (i ? 1 : -1) * (1 - shut) * 0.56; }); });

  // ---------- the ward dog, unless one of her own animals came along ----------
  let ward: PetActor | null = null; const basket: Vec3 = [10.2, 0.16, -1.9];
  void w.pets.add({ id: 'ward-dog', kind: 'dog', name: '', col: 1, wear: [], ear: 1, tail: 1, along: true }, basket, -30).then((a) => { ward = a; if (a) a.rest = 'lie'; }).catch(() => { /* no dog today */ });

  // ---------- caring: whatever she chooses is right, and nothing can go wrong ----------
  const glad = (b: (typeof beds)[number], secs = 2.2, pics?: string[]): void => { const q = b.who; if (!q) return; q.doll.pose = pick(['laugh', 'wave'] as const); g.later(secs, () => { if (q.sitting) q.doll.pose = 'sit'; }); w.say(q, pics ?? pick([['heart', 'heart'], ['thumbs', 'laugh'], ['you!', 'heart'], ['hp-doctor', 'thumbs']]), 2); sfx.giggle(); fx.burst([b.x, 1.5, Z + 0.1], { n: 18, up: 1.6, out: 1.3, cols: ['#f7b8b4', '#f6cf6e', '#a9c4a7', '#fffaf4'] }); };
  const over = (i: number, secs: number): void => g.later(secs, () => {
    acting = false; if (!done.has(i)) { done.add(i); sfx.star(); pin(i); } hud.count(beds.map((_, k) => (done.has(k) ? 1 : 0)), 'heart');
    if (done.size === beds.length && !paid) { paid = true; g.later(1, finale); } else if (at === i) menu(i);
  });
  const put = (b: (typeof beds)[number], parts: Part[], pos: Vec3): THREE.Group => { const o = g.make(parts); o.position.set(...pos); b.things.push(o); return o; };
  const cares: Record<Care, (b: (typeof beds)[number], i: number) => void> = {
    flowers: (b, i) => { const mine = present.now; const o = put(b, mine ? [...VASE, ...(mine.pic === 'hp-teddy' ? [] : BOUQUET)] : [...VASE, ...BOUQUET], [b.x - 0.92, 0.65 + Z * 0, Z + 0.52]); if (mine) { const t = g.make(mine.parts, o); t.position.set(0, mine.pic === 'hp-teddy' ? 0.27 : 0.2, 0); if (mine.pic !== 'hp-teddy') o.children[0]!.visible = true; present.now = null; fx.drop(); } fx.jump(o); w.me.act('hold', 1.2); sfx.sparkle(); fx.burst([b.x - 0.9, 1.1, Z + 0.6], { n: 18, up: 1.2, out: 0.7, cols: ['#e8807f', '#f7b8b4', '#f6cf6e'] }); g.later(0.8, () => glad(b, 2.2, mine ? ['wow', 'heart', 'heart'] : ['flower', 'heart'])); over(i, 2.4); },
    pillow: (b, i) => { g.drop(b.pillow); const o = g.make(PLUMP); b.pillow = o; o.position.set(b.x, 0.72, Z + 0.34); o.rotation.x = -0.2; w.me.act('work', 1.4); [0, 0.35, 0.7].forEach((t) => g.later(t, () => { sfx.drop(); fx.jump(o, 0.45); fx.burst([b.x, 1.1, Z + 0.4], { n: 9, up: 1.3, out: 0.9, fall: 0.5, size: 0.07, secs: 1.5, cols: ['#ffffff', '#fff4e4'] }); })); g.later(1.1, () => glad(b, 2.2, ['hp-pillow', 'heart'])); over(i, 2.6); },
    soup: (b, i) => { const o = put(b, TRAY, [b.x, SEAT + 0.17, Z + 1.13]); fx.jump(o); sfx.ding(); w.me.act('hold', 1.2); const puff = (): void => fx.burst([b.x - 0.1, 0.98, Z + 1.2], { n: 4, up: 0.28, out: 0.1, fall: -0.1, size: 0.03, secs: 0.9, cols: ['#ffffff'] }); [0.2, 0.9, 1.6, 2.3].forEach((t) => g.later(t, puff)); g.later(0.7, () => { if (b.who) { b.who.doll.pose = 'eat'; sfx.munch(); } }); g.later(2.7, () => { g.drop(o); glad(b, 2.2, ['yum', 'yum', 'heart']); }); over(i, 3.6); },
    cards: (b, i) => {
      const cols = ['#e8807f', '#f6cf6e', '#8fb8e6']; const l = cols.map((c, k) => { const o = put(b, [...CARD(c), ...FRONT[k]!.map((q) => ({ ...q, p: [q.p![0], q.p![1] + 0.135, q.p![2]] as Vec3 }))], [b.x + (k - 1) * 0.28, 1.0, Z + 1.36]); o.rotation.set(-0.25, Math.PI, (k - 1) * 0.1); return o; }); sfx.shuffle(); w.me.act('work', 0.8);
      const show = (k: number): void => { acting = true; hud.hide(); const o = l[k]!; let t = 0; const f = (dt: number): void => { if (t >= 1 || !o.parent) return; t = Math.min(1, t + dt * 2.2); o.rotation.y = Math.PI * (1 + t * 3); o.position.y = 1 + Math.sin(t * 3.14) * 0.3; }; flips.push(f); sfx.whoosh(); g.later(0.7, () => { w.say(w.me, [['heart'], ['cat', 'silly'], ['star', 'star']][k]!, 1.6); sfx.sparkle(); }); g.later(1.2, () => glad(b, 2, k === 1 ? ['cat', 'laugh', 'laugh'] : ['wow', 'laugh'])); g.later(2.4, () => { l.forEach((q) => g.drop(q)); flips.length = 0; }); over(i, 2.8); };
      acting = false; hud.show(cols.map((_, k): Knob => ({ pic: 'hp-cards', label: 'Pick', big: true, tap: () => show(k) })), { pic: 'fe-off', label: 'Done', tap: () => { l.forEach((q) => g.drop(q)); menu(i); } });
    },
    story: (b, i) => { const o = g.make(BOOK, null); w.me.doll.give(o); w.me.act('hold', 5); sfx.pick(); if (b.who) b.who.doll.pose = 'sit'; const tale = pick([['moon', 'cat', 'boat'], ['crown', 'pizza', 'dog'], ['pigeon', 'hat', 'whale']]); tale.forEach((s, k) => g.later(0.3 + k * 1.1, () => { w.say(w.me, [s], 1.05); tone(420 + k * 90, 520 + k * 90, 0.2, 0.04, 'sine'); })); g.later(3.7, () => { w.me.doll.give(null); g.drop(o); glad(b, 2.4, [tale[2]!, 'laugh', 'heart']); }); over(i, 4.8); },
    cast: (b, i) => { acting = false; hud.show((['heart', 'star', 'flower'] as const).map((k): Knob => ({ pic: k, label: { heart: 'Heart', star: 'Star', flower: 'Flower' }[k], big: true, tap: () => {
      if (acting) return; acting = true; hud.hide(); const n = stamps++ % 6; const o = g.make(STAMP[k]!, foot); if (n < 3) { o.position.set((n - 1) * 0.045, 0.2 + (n % 2) * 0.08, 0.185); } else { o.position.set((n - 4) * 0.03, 0.27, -0.03 - (n - 3) * 0.08); o.rotation.x = -1.4; } o.scale.setScalar(1.1); fx.jump(o, 0.6); w.me.act('work', 1.2); sfx.brush(); g.later(0.9, () => glad(b, 2.4, ['hp-cast', 'star', 'heart'])); over(i, 2.6); } })), { pic: 'fe-off', label: 'Done', tap: () => menu(i) }); },
    curtain: (b, i) => { open = open > 0.5 ? 0 : 1; sfx.zip(); w.me.act('wave', 0.9); if (!open) { g.later(0.5, () => { sfx.sparkle(); fx.burst([b.x, 2.4, Z + 0.7], { n: 26, up: 0.5, out: 1.2, fall: 0.3, size: 0.06, secs: 1.8, cols: ['#fff3c4', '#ffe9a0', '#ffffff'] }); }); } g.later(0.9, () => glad(b, 2.2, open ? ['moon', 'sleep', 'heart'] : ['sun', 'sun', 'heart'])); over(i, 2.6); },
    dog: (b, i) => {
      const a = w.pets.mine[0] ?? ward; if (!a) { cares.story(b, i); return; } w.pets.hold = true; a.stop(); a.rest = 'idle'; if (a.y || Math.abs(a.x - b.x) > 5) a.put([Math.min(9, b.x + 3), -0.6]);
      a.sound(); let on = false; const up = (): void => { if (on || w.place !== p) return; on = true; a.put([b.x + 0.22, SEAT + 0.13, Z + 1.5], 170); a.doll.joy = 4; sfx.pop(); a.act({ pose: 'hop', secs: 1.1 }, { pose: 'petted', secs: 1.8 }); if (b.who) b.who.doll.pose = 'laugh'; w.pets.burst(a.top, 'heart', 6); g.later(1, () => glad(b, 2.4, ['petpaw', 'heart', 'heart'])); g.later(3.4, () => { a.put([b.x + 1.1, Z + 2.5], 20); a.rest = 'sit'; w.pets.hold = false; if (a === ward) a.go(p.grid, [9.2, -1.4], 1.4, () => { a.put(basket, -30); a.rest = 'lie'; }); }); over(i, 3.8); };
      a.go(p.grid, [b.x + 1.1, Z + 2.4], 3, up); g.later(3, up);
    },
  };
  const flips: ((dt: number) => void)[] = []; p.each((dt) => { for (const f of flips) f(dt); });
  const leave = (): void => { if (at < 0) return; at = -1; acting = false; hud.hide(); g.end(); };
  const pool = (i: number): Care[] => { const b = beds[i]!; const rest = (['flowers', 'pillow', 'soup', 'cards', 'story', 'dog'] as Care[]).filter((c) => c !== b.wish); const k = i; return [b.wish, rest[k % 5]!, rest[(k + 2) % 5]!]; };
  const menu = (i: number): void => { if (at !== i) return; hud.show(pool(i).map((c): Knob => ({ pic: CARE[c][0], label: CARE[c][1], big: c === beds[i]!.wish && !done.has(i), lit: () => c === beds[i]!.wish && !done.has(i), tap: () => { if (acting) return; acting = true; hud.hide(); cares[c](beds[i]!, i); } })), { pic: 'fe-off', label: 'Bye', tap: leave }); hud.count(beds.map((_, k) => (done.has(k) ? 1 : 0)), 'heart'); };
  ['bed1', 'bed2', 'bed3', 'bed4', 'bed5'].forEach((id, i) => p.on(id, () => {
    if (at >= 0) return; const b = beds[i]!; at = i; acting = false; sfx.pop(); g.begin({ at: new THREE.Vector3(b.x + 0.25, 1.12, Z + 1.0), tall: 3.0, wide: 2.55, pitch: 13, yaw: 6 });
    if (b.who) { b.who.doll.pose = 'wave'; w.say(b.who, b.why, 2.4); const q = b.who; g.later(1.6, () => { if (q.sitting && !acting) q.doll.pose = 'sit'; }); } menu(i);
  }));
  /** Everybody has been looked after: the whole ward cheers, and the pay comes. */
  const finale = (): void => {
    leave(); g.begin({ at: new THREE.Vector3(0, 1.35, -1.4), tall: 5.2, wide: 5.4, pitch: 14 }); sfx.applause(); healed(25); w.life.bump('healed'); w.me.go(p.grid, [0, 0.2], () => { w.me.faceAngle(0); w.me.act('cheer', 2.6); });
    for (const b of beds) { if (b.who) { b.who.doll.pose = 'wave'; w.say(b.who, pick([['heart'], ['star'], ['thumbs']]), 3); } g.later(Math.random() * 1.2, () => fx.burst([b.x, 2, Z + 1], { n: 22, up: 2.6, out: 1.4, secs: 1.8 })); }
    nurse?.act('dance', 4); g.later(1.4, () => w.say(w.me, ['coin', 'star', 'hp-heart'], 2.4)); g.later(3.8, () => { for (const b of beds) if (b.who?.sitting) b.who.doll.pose = 'sit'; g.end(); party(w, p, g, 0.4); });
  };

  // ---------- the wheelchair race: two laps of nonsense, and always a photo finish ----------
  const CH = [g.make(WHEEL('#a9c4a7', '#fffaf4')), g.make(WHEEL('#f7b8b4', '#f6cf6e'))] as const; const lanes = [2.12, 1.08] as const; const x = [-7.3, -7.3]; const v = [0, 0]; let race = false; let laps = 0; let dir = 1; let going = false; let nurse: Person | null = null;
  const place = (): void => CH.forEach((o, i) => { o.position.set(x[i]!, 0, lanes[i]!); o.rotation.y = dir * Math.PI / 2; }); place();
  g.join(lookOf('hp-porter'), clothesOf('hp-porter'), [-8.4, 0.6], 60, (q) => { nurse = q; });
  const ride = (q: Person, i: number): void => q.sit([x[i]! + dir * 0.02, 0.47, lanes[i]!], dir * 90);
  const stop = (): void => { if (!race) return; race = false; going = false; hud.hide(); w.busy = false; w.me.stand(); w.me.put([Math.max(-9, Math.min(9, x[0]!)), 0.3], 0); if (nurse) { nurse.stand(); nurse.put([Math.max(-9, Math.min(9, x[1]! + 0.9)), 0.3], 0); } g.end(); };
  p.on('race', () => {
    if (race || !nurse) return; race = true; dir = x[0]! > 0 ? -1 : 1; place(); ride(w.me, 0); ride(nurse, 1); v[0] = v[1] = 0; const eye = new THREE.Vector3(x[0], 1, 1.4); g.begin({ at: eye, tall: 3.6, wide: 3.4, pitch: 15 });
    hud.show([{ pic: 'fp-fast', label: 'Faster', big: true, tap: () => { if (!going) return; v[0] = Math.min(6, v[0]! + 1.1); sfx.whoosh(); fx.burst([x[0]! - dir * 0.4, 0.15, lanes[0]], { n: 5, up: 0.6, out: 0.4, size: 0.06, cols: ['#fff8ea', '#e9d2b4'] }); } }], { pic: 'fe-off', label: 'Stop', tap: stop });
    ['3', '2', '1'].forEach((n, k) => g.later(0.3 + k * 0.6, () => { if (!race) return; tone(440, 440, 0.12, 0.07, 'triangle'); w.say(nurse!, [n], 0.55); })); g.later(2.2, () => { if (!race) return; going = true; v[0] = 1.4; v[1] = 1.4; tone(880, 880, 0.3, 0.08, 'triangle'); w.say(nurse!, ['wow'], 1); });
  });
  p.each((dt, t) => {
    if (!race) return; const f = w.focus; if (f) f.at.x += (THREE.MathUtils.clamp((x[0]! + x[1]!) / 2 + dir * 0.4, -7.6, 7.6) - f.at.x) * (1 - Math.exp(-dt * 6));
    if (going) { v[0] = Math.max(1.5, v[0]! - dt * 1.5); const lead = (x[0]! - x[1]!) * dir; v[1] = Math.max(1.4, v[0]! * (1 + lead * 0.35) + Math.sin(t * 2.1) * 0.7); for (const i of [0, 1] as const) x[i] = x[i]! + dir * v[i]! * dt; }
    CH.forEach((o, i) => { o.position.x = x[i]!; o.position.y = going ? Math.abs(Math.sin(t * 17 + i)) * 0.012 * v[i]! : 0; o.rotation.z = going ? Math.sin(t * 9 + i * 2) * 0.012 * v[i]! : 0; }); ride(w.me, 0); if (nurse) ride(nurse, 1);
    if (going && Math.max(x[0]! * dir, x[1]! * dir) > 7.1) {
      going = false; const m = dir * 7.2; x[0] = m; x[1] = m; laps++; sfx.applause(); fx.burst([m, 1.6, 1.6], { n: 46, up: 3, out: 1.8, secs: 1.8 }); for (const b of beds) if (b.who) w.say(b.who, pick([['wow'], ['cheer'], ['laugh']]), 2); w.say(w.me, ['trophy', 'twins'], 2.2);
      hud.hide(); if (laps === 2) g.later(0.8, () => fx.secret('hospital-race', [m, 1.9, 1.6])); g.later(2.3, () => { stop(); w.me.act('laugh', 1.4); nurse?.act('dance', 3); const q = p.def.taps.find((y) => y.id === 'race')!; p.tap({ ...q, at: [m, 0, 1.6], stand: [m, 0.3] }); });
    }
  });
  if (present.now) fx.hold({ parts: present.now.parts, sc: 1.25 }, 60, false);
};
export default code;
