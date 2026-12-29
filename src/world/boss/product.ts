import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { firstGood, goodName, MAX_GOODS, PACKS, PAINTS, PRINTS, SHAPES, TALL, type Good } from '../../game/boss';
import { drawEmblem } from '../../view/emblem';
import { buildProp } from '../../view/build';
import { pictureOf } from '../../view/bosspic';
import { GOLD } from '../rides/kit';
import type { Tile } from './deck';
import { goodProp, packParts } from './goods';
import { ease, MID, spring, TOP, v3, type Board } from './room';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const PACKNAMES = ['Gift box', 'Hat box', 'Bag', 'Glass dome'];
/** A new product, from the first shape to the shelf. */
export async function product(b: Board): Promise<void> {
  const { deck, w } = b; const r = w.stage.renderer; const kind = b.company.kind; b.look({ at: [0.06, 1.18, -0.75], tall: 1.75, wide: 1.55, pitch: 13, yaw: 21 }); b.gaze(v3(0, 1.1, -0.6));
  const shot = (g: Good, S = 150): string => pictureOf(r, goodProp(g), S);
  deck.hint('bz-product', 'What shall we make?'); const shapes = Array.from({ length: SHAPES }, (_, i) => firstGood(kind, i));
  const g: Good = { ...shapes[await deck.choose(shapes.map((q): Tile => ({ img: shot(q), label: goodName(q), big: true })))]! };
  // It stands on the turning plate. `o` holds it, so it can be swapped for a new version at any time.
  const o = b.put(new THREE.Group(), [MID.x, TOP + 1.4, MID.z], -24); let body = goodProp(g); o.add(body); let spin = 0.5; let jelly = 0; let jv = 0;
  const redo = (pop = true): void => { body.removeFromParent(); body.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); body = goodProp(g); o.add(body); if (pop) jv = 2.6; };
  const live = b.each((dt) => { spin += (0.35 - spin) * dt * 1.5; o.rotation.y += spin * dt; jv += (-jelly * 190 - jv * 9) * dt; jelly += jv * dt; body.scale.set(g.wide * (1 - jelly * 0.5), g.tall * (1 + jelly), g.wide * (1 - jelly * 0.5)); });
  await b.move(0.75, (k) => { o.position.y = TOP + 1.4 * (1 - Math.min(1, k * 1.6)) ** 1.0; if (k > 0.62 && jv === 0) { jv = -2.4; sfx.drop(); } }); b.say(1); b.say(2);
  // Pull it like jelly.
  deck.hint('bz-stretch', 'Pull it up, squash it, spin it'); let last = 0;
  b.touch({ drag: (dx, dy) => { spin = clamp(dx * 0.4, -14, 14) || spin; const was = g.tall; g.tall = clamp(g.tall - dy * 0.0042, ...TALL); g.wide = clamp(1 / Math.sqrt(g.tall) * (g.tall > 1 ? 0.99 : 1.02), ...TALL); jelly += (g.tall - was) * 0.35; if (Math.abs(g.tall - last) > 0.05) { last = g.tall; tone(180 + g.tall * 260, 200 + g.tall * 300, 0.07, 0.06, 'triangle'); } }, up: () => { jv += 1.2; } });
  await deck.ok('Perfect'); b.touch({ drag: (dx) => { spin = clamp(dx * 0.4, -14, 14); } });
  // Two colors: a bucket of paint for each.
  for (const slot of ['a', 'b'] as const) {
    deck.hint('bz-colors', slot === 'a' ? 'The big color' : 'And the second one'); deck.tiles(PAINTS.map((c) => ({ col: c, label: `Color ${c}` })), g[slot], (i) => { g[slot] = i; sfx.splash(); redo(); b.g.fx.burst(v3(MID.x, 1.2, MID.z + 0.2), { n: 26, cols: [PAINTS[i]!], up: 1.8, out: 1.1, size: 0.05 }); if (Math.random() < 0.3) b.say(Math.floor(Math.random() * 4)); }); await deck.ok('Next');
  }
  // The print goes on under a brass press.
  deck.hint('bz-print', 'Press on a print'); const press = b.make([{ s: 'cyl', d: [0.42, 0.1], c: GOLD, f: 'metal', n: 32 }, { s: 'cyl', d: [0.4, 0.05], p: [0, -0.05, 0], c: b.tint.hex, n: 32 }, { s: 'cyl', d: [0.06, 2.4], p: [0, 0.1, 0], c: GOLD, f: 'metal', n: 12 }], [MID.x, 3.2, MID.z]); let busy = false;
  deck.tiles(PRINTS.map((n, i) => ({ img: shot({ ...g, print: i }, 110), label: n[0]!.toUpperCase() + n.slice(1) })), 0, (i) => { g.print = i; if (busy) return; busy = true; const top = TOP + 0.62 * g.tall; void b.move(0.2, (k) => { press.position.y = 3.2 + (top - 3.2) * k * k; }).then(() => { redo(false); jelly = -0.3; sfx.drop(); tone(90, 50, 0.16, 0.2); b.g.fx.burst(v3(MID.x, TOP + 0.1, MID.z), { n: 18, up: 0.8, out: 1.8, cols: ['#ffffff', b.tint.pale], size: 0.05 }); return b.move(0.4, (k) => { press.position.y = top + (3.2 - top) * k; }); }).then(() => { busy = false; }); });
  await deck.ok('Next'); if (busy) await b.wait(0.7); b.drop(press);
  // The package, with the emblem of the company on it.
  deck.hint('bz-ribbon', 'And the package?'); const col = [b.tint.hex, b.tint.pale]; const size = new THREE.Box3().setFromObject(body); const W = clamp(Math.max(size.max.x - size.min.x, size.max.z - size.min.z) * 0.92, 0.5, 0.74); const H = clamp((size.max.y - size.min.y) + 0.05, 0.4, 0.86);
  g.pack = await deck.choose(Array.from({ length: PACKS }, (_, i) => { const { body: q, lid } = packParts(i, 0.55, 0.5); return { img: pictureOf(r, buildProp({ parts: [...q, ...lid], col })), label: PACKNAMES[i]!, big: true }; }));
  deck.hint(null); const { body: under, lid } = packParts(g.pack, W, H); sfx.whoosh(); await b.fly(o, v3(MID.x, TOP + H + 0.35, MID.z), 0.5, 0); const box = b.make(under, [MID.x, TOP + (g.pack === 3 ? 0.05 : 0), MID.z], 0, { col }); box.scale.setScalar(0.01);
  await b.move(0.5, (k) => { box.scale.setScalar(Math.max(0.01, spring(k))); }); spin = 0; live(); await b.move(0.3, (k) => { o.rotation.y *= 1 - k; }); await b.fly(o, v3(MID.x, TOP + 0.03, MID.z), 0.55, 0, 0.55); sfx.brush();
  const cap = b.make(lid, [MID.x, TOP + 1.3, MID.z], 0, { col }); sfx.whoosh(); await b.move(0.45, (k) => { cap.position.y = TOP + (g.pack === 3 ? 0.05 : 0) + 1.3 * (1 - k * k); }); sfx.drop(); b.g.fx.jump(box, 0.1); const tag = b.sheet(0.34, 0.34, 300); drawTag(tag.x, tag.c, b); tag.done(); const front = g.pack === 1 ? W / 2 + 0.012 : g.pack === 2 ? W * 0.31 + 0.012 : W / 2 + 0.03; tag.mesh.position.set(MID.x, TOP + H * 0.45, MID.z + front); if (g.pack === 3) tag.mesh.position.set(MID.x, TOP + 0.02, MID.z + front + 0.05); tag.mesh.scale.setScalar(0.01);
  await b.move(0.4, (k) => { tag.mesh.scale.setScalar(Math.max(0.01, spring(k)) * (g.pack === 3 ? 0.6 : 1)); }); sfx.sparkle();
  // The big moment: she opens it for the whole table.
  b.look({ at: [0, 1.25, -1.2], tall: 2.4, wide: 2.6, pitch: 11 }); deck.hint('k-sparkle', 'Show them!'); let shake = 0; const wob = b.each((dt, t) => { shake = Math.max(0.25, shake - dt); const q = Math.sin(t * 22) * 0.025 * shake; box.rotation.z = cap.rotation.z = q; });
  b.touch({ tap: () => { shake = 1.6; sfx.tap(); } }); await deck.ok('Ta-da!', 'k-party'); wob(); deck.hint(null); b.touch(null); box.rotation.z = 0; const roll = [220, 262, 330, 392]; roll.forEach((f, i) => tone(f, f, 0.12, 0.08, 'triangle', i * 0.09)); await b.wait(0.45);
  sfx.pop(); b.gaze(v3(-0.66, 1.4, -0.6)); void b.move(0.9, (k) => { cap.position.y = TOP + k * 2.6; cap.position.x = MID.x - k * 1.6; cap.rotation.z = k * 3; cap.scale.setScalar(1 - k * 0.6); }).then(() => b.drop(cap)); b.confetti(v3(0, 1.4, -0.6), 70); b.cheer(); void b.move(0.5, (k) => { box.scale.setScalar(Math.max(0.01, 1 - k)); tag.mesh.scale.setScalar(Math.max(0.01, 1 - k)); });
  const rise = b.each((dt) => { o.rotation.y += dt * 2.4; }); await b.move(1.0, (k) => { o.position.set(MID.x - 0.66 * ease(k), TOP + 0.03 + spring(k) * 0.3, MID.z); o.scale.setScalar(0.55 + 0.45 * Math.min(1, k * 3)); }); await b.wait(1.7); rise();
  b.save({ goods: [...b.desk.goods, g].slice(-MAX_GOODS) }); void b.poster();
  // And there it stands, on the shelf and on the tower outside.
  b.look({ at: [-5.3, 1.75, -3.7], tall: 2.6, wide: 1.9, pitch: 8, full: true }); b.gaze(b.slot()); sfx.whoosh(); await b.fly(o, b.slot(), 1.1, 0.7, 0.86); sfx.ding(); b.stock(); b.drop(o); b.g.fx.burst(b.slot().add(v3(0, 0.4, 0.2)), { n: 30, cols: ['#ffd95e', '#ffffff'], up: 1.4 }); await b.wait(1.5);
  b.look({ at: [2.9, 2.75, -5], tall: 3.4, wide: 2.9, pitch: 1, full: true }); await b.wait(2.3); b.look({ at: [0, 1.35, -1.2], tall: 2.7, wide: 2.9 });
}
function drawTag(x: CanvasRenderingContext2D, c: HTMLCanvasElement, b: Board): void { x.fillStyle = b.tint.pale; x.fillRect(0, 0, c.width, c.height); drawEmblem(x, b.company, { x: c.width * 0.04, y: c.width * 0.04, size: c.width * 0.92 }); }
