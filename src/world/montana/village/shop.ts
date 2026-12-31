import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { change } from '../../../game/closet';
import { garment, type Outfit, type Slot, type Worn } from '../../../game/outfit';
import { store } from '../../../store';
import { sew, wearMat } from '../../../view/wear';
import { drawWith } from '../../../view/wearpic';
import { detail } from '../../lod';
import type { Play } from '../../play';
import { snap, type Knob } from '../../rides/kit';
import type { Game } from './game';

type V3 = [number, number, number];
/** What stands on the boards, from the top left. Every pair can be put on. */
const PAIRS: (Worn & { at: V3 })[] = (['cowboy-boots:0', 'cowboy-boots:3', 'cowboy-boots:5', 'shearling-boots:0', 'hiking-boots:0', 'lug-chelsea:5', 'cowboy-boots:1', 'hiking-boots:4', 'lug-chelsea:1']).map((s, i) => { const [id, col] = s.split(':'); return { id: id!, col: +col!, at: [-0.8 + (i % 3) * 0.8, 1.755 - Math.floor(i / 3) * 0.64, -2.64] as V3 }; });
/** What the steam makes of a hat. */
const SHAPES = [['cowboy-hat', 'mv-brim', 'Curl'], ['fedora', 'mv-crown', 'Pinch'], ['felt-hat', 'mv-hat', 'Wide']] as const;
const PEGS: (Worn & { at: V3 })[] = [['cowboy-hat', 1], ['felt-hat', 2], ['cowboy-hat', 3], ['fedora', 5], ['cowboy-hat', 0], ['felt-hat', 4]].map(([id, col], i) => ({ id: id as string, col: col as number, at: [3.16 + (i % 3) * 0.6, i < 3 ? 2.27 : 1.69, -2.66] as V3 })).filter((_, i) => i !== 3);
const STAND: V3 = [3.31, 1.02, -2.54]; const RUG: [number, number] = [0.4, -0.55];

/** Boots to try, hats to shape with steam, and a big mirror. What stands here is sewn from the same pieces that she wears. */
export function shop(g: Play, game: Game): { boots(): void; hats(): void; mirror(): void } {
  const { w, p } = g; const { me } = w; let here = true; let on: { slot: Slot; now: Worn } | null = null; let shots: string[] = []; let busy = 0; let pose = 0; const mat = g.keep(wearMat(true)); mat.side = THREE.DoubleSide; { const b = mat.uniforms.bones!.value as Float32Array; for (let i = 0; i < b.length / 12; i++) b[i * 12] = b[i * 12 + 5] = b[i * 12 + 10] = 1; }
  p.leave(() => { here = false; if (on) void w.dress(); on = null; });
  const cache = new Map<string, THREE.BufferGeometry>(); p.leave(() => { for (const q of cache.values()) q.dispose(); });
  /** One pair or one hat, standing with its middle on a spot. */
  const show = async (o: THREE.Mesh, slot: Slot, q: Worn): Promise<void> => {
    const key = `${q.id}:${q.col}`; o.userData.key = key; let geo = cache.get(key); if (!geo) { geo = (await sew({ [slot]: { id: q.id, col: q.col } }, store.me.look, { alone: true })).geo; const was = cache.get(key); if (!here || was) { geo.dispose(); if (!here) return; geo = was!; } else { const pos = geo.getAttribute('position'); const v = new THREE.Vector3(); const b = geo.boundingBox = new THREE.Box3(); for (const i of geo.index!.array) b.expandByPoint(v.fromBufferAttribute(pos, i)); cache.set(key, geo); } }
    if (o.userData.key !== key) return; const b = geo.boundingBox!; o.geometry = geo; o.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); o.parent!.visible = true; detail(o, false, 1.6);
  };
  const put = (slot: Slot, q: Worn, at: V3, k: number, ry = 0, rx = 0): THREE.Mesh => { const t = g.add(new THREE.Group()); t.position.set(...at); t.rotation.set(rx, ry, 0); t.scale.setScalar(k); t.visible = false; const o = new THREE.Mesh(new THREE.BufferGeometry(), mat); o.frustumCulled = false; t.add(o); void show(o, slot, q).catch(() => { /* an empty spot on the board */ }); return o; };
  drawWith(w.stage.renderer); const pairs = PAIRS.map((q, i) => put('shoes', q, q.at, 1.22, 0.62 - (i % 3) * 0.12)); PEGS.forEach((q) => put('hat', q, q.at, 0.8, 0, 0.95)); const blank = put('hat', { id: 'cowboy-hat', col: 0 }, STAND, 1.0, 0.25); const top = blank.parent!;

  // ---------- trying on ----------
  const wearing = (): Outfit => (on ? change(store.me.outfit, on.slot, on.now, store.me.outfit) : store.me.outfit);
  const dress = (): void => { void me.doll.dress(store.me.look, wearing()).catch(() => { /* she keeps what she has on */ }); };
  const mine = (): boolean => { if (!on) return false; const q = store.me.outfit[on.slot]; return q?.id === on.now.id && q.col === on.now.col; };
  const owned = (): boolean => { const q = on && garment.get(on.now.id); return !!q && store.has(q.id, q.price); };
  /** What she likes stays on; what she does not have yet is paid first. */
  const keep = (): void => { if (!on || busy > 0 || mine()) return; const q = garment.get(on.now.id)!; if (!owned() && !store.buy(q.id, q.price)) { sfx.nope(); w.say(me, ['coin', '?'], 1.8); return; } store.dress(on.slot, { ...on.now }); dress(); sfx.coin(); sfx.sparkle(); me.act('cheer', 1.6); g.fx.burst([me.x, on.slot === 'hat' ? 1.7 : 0.4, me.z + 0.3], { n: 22, up: 1.4, out: 1.1, cols: ['#ffd98a', '#fff6ec', '#e2574c'] }); game.mates.forEach((n, i) => g.later(0.3 + i * 0.3, () => n.act('cheer', 1.4))); w.say(me, [on.slot === 'hat' ? 'mv-hat' : 'mt-boot', 'heart'], 2); buttons(); };
  let buttons = (): void => { /* set by what she does */ };
  const keeper = (): Knob => ({ pic: owned() ? 'heart' : 'coin', label: owned() ? 'Wear it' : `Buy for ${garment.get(on!.now.id)!.price}`, big: true, tap: keep, gone: () => mine() || busy > 0 });
  const photo: Knob = { pic: 'camera', label: 'Photo', tap: () => { const pals = game.mates.length; me.faceAngle(0); shots.push(snap(w, { at: [me.x + (pals ? 0.05 : 0), pals ? 1.0 : 1.05, me.z], tall: pals ? 3.0 : 2.4, wide: 0, pitch: 4 })); if (shots.length > 3) shots.shift(); sfx.camera(); g.fx.burst([me.x, 1.9, me.z + 0.4], { n: 10, up: 0.7, out: 1, fall: 0.8 }); } };
  const done = (at: [number, number]) => (): void => { on = null; busy = 0; void w.dress(); pairs.forEach((o) => { if (o.userData.key && o.geometry.index) o.parent!.visible = true; }); me.put(at); const l = shots; shots = []; if (l.length) w.sheet('mt-photos', { urls: l }); };

  let pair = -1;
  const boots = (): void => {
    if (game.id) return; sfx.pop(); shots = []; pair = -1; me.put(RUG, 8); game.beside([RUG[0] + 0.92, RUG[1] - 0.25, -14], [RUG[0] - 0.92, RUG[1] - 0.25, 14]); const near = (): void => g.begin({ at: new THREE.Vector3(RUG[0] - 0.05, game.tall ? 0.98 : 0.68, RUG[1]), tall: game.tall ? 3.5 : 2.6, wide: 2, pitch: 9, ease: 4 }); near();
    const next = (d: number) => (): void => { if (busy > 0) return; if (pair >= 0) pairs[pair]!.parent!.visible = true; pair = (pair + d + PAIRS.length) % PAIRS.length; const q = PAIRS[pair]!; pairs[pair]!.parent!.visible = false; on = { slot: 'shoes', now: { id: q.id, col: q.col } }; busy = 0.45; dress(); sfx.brush(); g.fx.burst([me.x, 0.25, me.z + 0.2], { n: 12, up: 0.7, out: 0.8, size: 0.05, cols: ['#fff6ec', '#e8b872'] }); g.later(0.45, () => { if (game.id === 'boots') { tone(130, 90, 0.08, 0.1, 'square'); me.act('model', 2); } }); buttons(); };
    buttons = () => game.start('boots', [{ pic: 'mt-boot', label: 'Next pair', big: true, tap: next(1) }, ...(on ? [keeper()] : []), { pic: 'mv-boots', label: 'Boot step', tap: () => { me.act('dance', 2.2); for (let i = 0; i < 6; i++) g.later(0.12 + i * 0.3, () => { if (game.id === 'boots') tone(i % 2 ? 150 : 110, 70, 0.07, 0.12, 'square'); }); game.mates.forEach((n) => n.act('dance', 2.2)); } }, photo, { pic: 'hanger', label: 'All shoes', tap: () => { game.stop(); w.sheet('shop', { slot: 'shoes', style: 'classic' }); } }], 'Done', done([RUG[0], 0.1]));
    buttons(); next(1)();
  };

  let shape = 0; let col = 0;
  const steam = (n: number, secs = 0.9): void => { for (let i = 0; i < 6; i++) g.later(i * secs / 6, () => g.fx.burst([STAND[0] + (Math.random() - 0.5) * 0.3, STAND[1] + 0.05 + i * 0.03, STAND[2] + 0.18], { n, up: 0.7, out: 0.35, fall: -0.3, size: 0.17, secs: 0.9, soft: true, cols: ['#ffffff', '#f4f7fb'] })); };
  const hats = (): void => {
    if (game.id) return; sfx.pop(); shots = []; const h = store.me.outfit.hat; shape = Math.max(0, SHAPES.findIndex((q) => q[0] === h?.id)); col = SHAPES.some((q) => q[0] === h?.id) ? h!.col : 0; const x = STAND[0]; me.put([x - 0.62, -1.75], 24); game.beside([x - 1.6, -1.65, 26], [x - 2.5, -1.4, 26]);
    g.begin({ at: new THREE.Vector3(x - (game.tall ? 0.2 : 0.1), game.tall ? 1.15 : 1.12, -2.0), tall: game.tall ? 3.7 : 2.45, wide: 1.9, pitch: 8, ease: 4 }); on = { slot: 'hat', now: { id: SHAPES[shape]![0], col } };
    const make = (how: 'steam' | 'dye'): void => { if (busy > 0) return; busy = how === 'steam' ? 1.15 : 0.6; const now = { id: SHAPES[shape]![0], col }; on = { slot: 'hat', now }; me.act('work', busy); if (how === 'steam') { sfx.steam(); steam(3); } else { sfx.brush(); const c = garment.get(now.id)!.cols[col]![0]!; g.fx.burst([STAND[0], STAND[1] + 0.2, STAND[2] + 0.2], { n: 18, up: 0.9, out: 0.8, size: 0.07, cols: [c, '#fff6ec'] }); }
      g.later(busy * 0.55, () => void show(blank, 'hat', now).catch(() => { /* the old shape stays */ })); g.later(busy, () => { if (game.id !== 'hats') return; dress(); g.fx.jump(top, 0.08); sfx.sparkle(); me.act('model', 1.8); w.say(me, ['mv-hat', 'star'], 1.4); }); buttons(); };
    buttons = () => game.start('hats', [...SHAPES.map(([, pic, label], i): Knob => ({ pic, label, lit: () => shape === i, tap: () => { if (busy > 0 || shape === i) return; shape = i; make('steam'); } })), { pic: 'mv-dye', label: 'Color', tap: () => { if (busy > 0) return; col = (col + 1) % garment.get(SHAPES[shape]![0])!.cols.length; make('dye'); } }, keeper(), photo, { pic: 'hanger', label: 'All hats', tap: () => { game.stop(); w.sheet('shop', { slot: 'hat' }); } }], 'Done', done([x - 0.3, -1.5]));
    void show(blank, 'hat', on.now).catch(() => { /* the old one stays */ }); dress(); buttons(); me.act('model', 1.6);
  };

  const POSES = ['model', 'wave', 'cheer', 'laugh'] as const;
  const mirror = (): void => {
    if (game.id) return; sfx.sparkle(); shots = []; pose = 0; const pals = game.mates.length; me.put([2.6, -1.75], -20); game.beside([3.4, -1.6, -26], [0.95, -1.6, -8]); g.begin({ at: new THREE.Vector3(pals ? 2.2 : 2.3, game.tall ? 1.2 : 1.0, -1.9), tall: game.tall ? 3.8 : 2.75, wide: pals ? 2.7 : 2.0, pitch: 5, yaw: -27, ease: 4 }); me.act('model', 2.2);
    let turned = false; game.start('mirror', [{ pic: 'mv-spin', label: 'Turn', tap: () => { turned = !turned; sfx.whoosh(); me.faceAngle(turned ? 160 : -20); } }, { pic: 'mv-star', label: 'Pose', big: true, tap: () => { const n = POSES[++pose % 4]!; me.act(n, 2.4); game.mates.forEach((q, i) => q.act(POSES[(pose + i + 1) % 4]!, 2.4)); sfx.pop(); } }, photo], 'Done', done([1.8, -1.0]));
  };
  p.each((dt) => { busy = Math.max(0, busy - dt); });
  return { boots, hats, mirror };
}
