import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { decorateFor, type Holiday } from '../../game/holidays';
import { openest } from '../../game/party';
import { autoPlace, footprint, settleOnSurface, worldPose, type Items, type Pose } from '../../game/placement';
import type { ItemDef, Own, Placed, RoomState, Spot2 } from '../../game/types';
import { ITEMS, slotsOf } from '../../view/build';
import { calm } from '../../view/calm';
import { Furniture } from '../../view/furniture';
import { around, type Kit } from '../courier';
import type { Decorator } from '../decorate';
import type { Place, World } from '../world';
import { buildParts } from '../../view/shapes';
import { buffet as cloth, catwalk, string, tumbler } from './stuff';

/** The party's own things in one room. They stand where they were found a place for, and know nothing of hers. */
class Layer extends Furniture { constructor(d: Decorator, private poses: Map<string, Pose>) { super(d.room); d.group.add(this.root); } override pose(p: Placed): Pose { return this.poses.get(p.id)!; }
  /** A set table has a glass of soda, not one on a stem. */
  private set_ = new Map<number, Map<string, THREE.BufferGeometry>>();
  override shapes(item: string, col: number, own?: Own): Map<string, THREE.BufferGeometry> { if (item !== 'hol-setting') return super.shapes(item, col, own); let g = this.set_.get(col); if (!g) { const def = ITEMS[item]!; g = buildParts(def.parts.flatMap((q) => (q.g === 'glass' ? tumbler([q.p![0]! - 0.01, 0, q.p![2]!]) : [q])), slotsOf(def, col), true, true); this.set_.set(col, g); } return g; }
  override dispose(): void { super.dispose(); for (const g of this.set_.values()) for (const q of g.values()) q.dispose(); } }
/** Where a plate, the cake or a tray goes: on top of something, in metres of the whole home, and whose top it is. */
export interface Plate { at: THREE.Vector3; host: string; d: Decorator }
const DISH = '~dish'; const TABLE = '~buffet';
const DEFS: Items = { ...ITEMS, [DISH]: { ...ITEMS['hol-lemonade']!, id: DISH, size: [0.32, 0.26, 0.32] } as ItemDef, [TABLE]: { ...ITEMS['hol-lanterns']!, id: TABLE, size: [1.04, 0.76, 0.56], cat: 'table', surfaces: [{ x: 0, y: 0.755, z: 0, w: 0.98, d: 0.5 }] } as ItemDef };

/** How good a top is for the food: a real table first, then a low one in front of the sofa, then anything else at hand height. */
function tops(s: RoomState): { i: Placed; k: number; q: number }[] {
  return s.items.flatMap((i) => { const def = DEFS[i.item]; if (!def?.surfaces || i.on || i.wall || def.tap === 'seat' || def.cat === 'rest' || def.cat === 'bath' || /stove|sink|-tv$|grill|record|piano|fireplace|mantel|desk|vanity|night/.test(def.id)) return []; return def.surfaces.map((t, k) => { const small = Math.min(t.w, t.d); const table = t.y > 0.6 && t.y < 0.86 && small >= 0.58; const low = t.y >= 0.25 && t.y < 0.56; const above = def.surfaces!.some((o) => o.y > t.y + 0.05 && o.y < t.y + 0.4); return { i, k, q: small < 0.3 || t.y > 1.06 || t.y < 0.25 || above ? -1 : (table ? 5 : low ? 3 : 1.5) + Math.min(1.5, t.w * t.d) }; }).filter((x) => x.q > 0); }).sort((a, b) => b.q - a.q);
}
/** Finds free places for up to `n` plates, and gives them as things standing there, so decorations go round them. `row`: only along the middle, because people sit and eat there. */
function plates(s: RoomState, n: number, row: boolean): { s: RoomState; ids: string[] } {
  const ids: string[] = []; let hosts = 0; for (const { i, k } of tops(s)) {
    if (ids.length >= n || hosts >= 2) break; const t = DEFS[i.item]!.surfaces![k]!; let some = false; const wide = t.w >= t.d; const cells: Spot2[] = []; const nx = Math.max(1, Math.floor(t.w / 0.34)); const nz = row ? 1 : Math.max(1, Math.floor(t.d / 0.34));
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) cells.push([t.x + (a - (nx - 1) / 2) * Math.min(0.42, t.w / nx), t.z + (b - (nz - 1) / 2) * Math.min(0.4, t.d / nz)]);
    // From the middle outwards, so the best dish is in the middle.
    cells.sort((p, q) => Math.hypot(p[0] - t.x, (p[1] - t.z) * (wide ? 1.4 : 1)) - Math.hypot(q[0] - t.x, (q[1] - t.z) * (wide ? 1.4 : 1)));
    for (const [x, z] of cells) { if (ids.length >= n) break; const q = settleOnSurface(s, DEFS, DEFS[DISH]!, i.id, t, 0, x, z); if (!q.free || Math.hypot(q.x - x, q.z - z) > 0.2 || Math.abs(q.x - t.x) + 0.13 > t.w / 2 + 0.05 || Math.abs(q.z - t.z) + 0.13 > t.d / 2 + 0.05) continue; const id = `~p${ids.length}`; ids.push(id); some = true; s = { ...s, items: [...s.items, { id, item: DISH, col: 0, rot: 0, on: i.id, x: q.x, y: q.y, z: q.z }] }; }
    if (some) hosts++;
  } return { s, ids };
}
/** Against a wall and with air around it, so nobody at the food stands between chairs; closer, or in the open, only where there is no other place. */
function tableFor(room: Decorator['room'], s: RoomState): Omit<Placed, 'id' | 'item' | 'col'> | null {
  const def = DEFS[TABLE]!; for (const [w, d, back] of [[1.7, 1.15, true], [1.35, 0.9, true], [1.6, 1.2, false], [1.04, 0.56, true]] as const) { const at = autoPlace(room, s, DEFS, { ...def, back, size: [w, 0.76, d] }); if (!at) continue; const k = back ? (d - 0.56) / 2 - 0.04 : 0; return { ...at, x: at.x - (at.rot === 1 ? k : at.rot === 3 ? -k : 0), z: at.z - (at.rot ? 0 : k) }; } return autoPlace(room, s, DEFS, def);
}
export interface Decor { plates: Plate[]; /** Everything that was put up, for the choice at the end. */ items: { item: string; col: number }[]; /** Open floor in the middle, where people dance, and how far it reaches. */ mid: Spot2; strip: { x: number; z0: number; z1: number; w: number } | null; up(): Promise<void>; down(fast?: boolean): void; lamps: World['extraLamps']; dark(k: number): void; /** Its floor again after a change, and what else stands there. */ block(): void; also: (() => void) | null; tick(dt: number, t: number): void }

/** Lays a party over the main room and the ones next to it, on places that are really free. Her own rooms are only read. */
export function decorate(w: World, p: Place, main: Decorator, others: Decorator[], kit: Kit, o: { all: Decorator[];  fest: Holiday; n: number; lights?: readonly string[]; runway: boolean; ball: boolean }): Decor {
  const layers: { d: Decorator; f: Layer; all: RoomState; order: Placed[]; shown: Set<string> }[] = []; const lamps: World['extraLamps'] = []; const plateList: Plate[] = []; const own: THREE.Object3D[] = []; const spin: THREE.Object3D[] = []; let gone = false; let light = 1; const me_ = { also: null } as unknown as Decor; const row = o.fest.steps.some((x) => x.at === 'setting'); const col = o.fest.palettes[0]!.dots;
  const hers = (d: Decorator): RoomState => ({ ...d.state, items: bare(d).items.map(({ fest: _, ...i }) => i) }); let buffet: THREE.Object3D | null = null;
  // Moving boxes are out of sight while the party lasts. Only the picture, the floor and the taps leave them out: her room and the save still have them.
  const away = new Set(o.all.flatMap((d) => d.state.items.filter((i) => i.item === 'moving-box').map((i) => i.id)));
  function bare(d: Decorator): RoomState { return { ...d.state, items: d.state.items.filter((i) => i.item !== 'moving-box' && !away.has(i.on ?? '')) }; }
  const tuck = (): void => { const was = o.all.map((d) => d.state); o.all.forEach((d) => { const s = bare(d); if (s.items.length === d.state.items.length) return; d.furniture.set(s); for (const i of d.state.items) if (!s.items.includes(i)) p.untap(`${d.id}/${i.id}`); d.state = s; }); main['ground'](); o.all.forEach((d, i) => { d.state = was[i]!; }); };
  const untuck = (): void => { for (const d of o.all) if (bare(d).items.length < d.state.items.length) { d.furniture.set(d.state); d['taps'](); } }; tuck();
  [main, ...others].forEach((d, n) => {
    let s = hers(d); const before = new Set(s.items.map((i) => i.id)); let ids: string[] = []; if (plateList.length < (n ? 3 : o.n)) {
      let q = plates(s, o.n - plateList.length, row);
      if (!n && q.ids.length < (row ? 1 : 2)) { const at = tableFor(d.room, s); if (at) { s = { ...s, items: [...s.items, { id: '~b', item: TABLE, col: 0, ...at }] }; q = plates(s, o.n, row); const b = kit.make(cloth(col[0]!), d.group, [at.x, 0, at.z]); b.rotation.y = at.rot * Math.PI / 2; buffet = b; own.push(b); b.visible = false; } }
      s = q.s; ids = q.ids;
    }
    const next = decorateFor(d.room, s, DEFS, o.fest, undefined); const poses = new Map<string, Pose>(); const items = next.items.filter((i) => i.fest === o.fest.id && !before.has(i.id));
    for (const id of ids) { const i = s.items.find((q) => q.id === id)!; const at = worldPose(i, d.room, s.items, DEFS); plateList.push({ at: new THREE.Vector3(at.x + d.at.x, at.y, at.z + d.at.z), host: i.on!, d }); }
    for (const i of items) poses.set(i.id, worldPose(i, d.room, next.items, DEFS));
    const rank = (i: Placed): number => { const q = ITEMS[i.item]!.place; return q === 'rug' ? 0 : q === 'floor' ? 1 : q === 'wall' ? 2 : q === 'hang' ? 3 : 4; }; const order = [...items].sort((a, b) => rank(a) - rank(b) || poses.get(a.id)!.x - poses.get(b.id)!.x); layers.push({ d, f: new Layer(d, poses), all: { ...next, items }, order, shown: new Set() });
  });

  /** Where nobody walks because of the party's things. Asked again whenever her room says the floor changed. */
  const block = (): void => { if (gone) return; tuck(); me_.also?.(); for (const l of layers) for (const i of l.order) { const def = ITEMS[i.item]!; if (i.on || i.wall || def.place !== 'floor') continue; const q = l.f.pose(i); const [a, b] = footprint(def, q.rot as 0); p.grid.block(q.x + l.d.at.x, q.z + l.d.at.z, a, b, 0, 0.13); } if (buffet) { const q = buffet.position; const t = Math.abs(Math.sin(buffet.rotation.y)) > 0.5; p.grid.block(main.at.x + q.x, main.at.z + q.z, t ? 0.56 : 1.04, t ? 1.04 : 0.56, 0, 0.13); } };
  const stop = o.all.map((d) => d.watch(block)); block();
  const A = main.at; const R = main.room; const area = { x0: A.x - R.w / 2, x1: A.x + R.w / 2, z0: A.z - R.d / 2, z1: A.z + R.d / 2 }; const can = around(p.grid, [w.me.x, w.me.z]); const doors: Spot2[] = R.door.w ? [[A.x + R.door.x, area.z0 + 0.5]] : []; const open = openest((x, z) => can(x, z), area, doors); let strip: Decor['strip'] = null;
  if (o.runway) {
    // The longest free way from the back of the room to the front.
    let best = 0; for (let x = area.x0 + 0.6; x <= area.x1 - 0.6; x += 0.125) for (const wide of [0.9, 0.7]) { let from = NaN; for (let z = area.z0 + 0.3; z <= area.z1; z += 0.125) { const ok = [-1, 0, 1].every((k) => can(x + k * (wide / 2 - 0.18), z)); if (ok && Number.isNaN(from)) from = z; if ((!ok || z + 0.125 > area.z1 - 0.1) && !Number.isNaN(from)) { const len = z - from - Math.abs(x - open.at[0]) * 0.25; if (len > best + 0.05) { best = len; strip = { x, z0: from - 0.05, z1: z, w: wide }; } from = NaN; } } }
    const s = strip as Decor['strip']; if (s) { const m = kit.make(catwalk(s.w, s.z1 - s.z0, col[1]!, col[0]!), p.built.root, [s.x, 0.005, (s.z0 + s.z1) / 2]); m.visible = false; own.push(m); }
  }
  const lines: THREE.Object3D[] = []; if (o.lights) for (const [k, z] of [-R.d / 2 + (R.open ? 0.3 : 0.5), 0.2, R.d / 2 - 0.3].entries()) { const y = R.open ? 2.35 - k * 0.05 : Math.min(R.h, R.arch?.gable?.eave ?? R.h, R.arch?.hang ?? R.h) - 0.12; const m = kit.make(string(R.w - 0.12, y, z, 0.16 + R.w * 0.02, o.lights, !!R.open && k === 0), main.group); m.visible = false; lines.push(m); own.push(m); lamps.push({ at: new THREE.Vector3(A.x + (k - 1) * R.w * 0.28, y - 0.3, A.z + z), col: '#c98f50', r: 3.4 }); }
  for (const l of layers) for (const i of l.order) { const def = ITEMS[i.item]!; if (!def.light || !i.lit || !def.light.r) continue; const q = l.f.pose(i); if (lamps.length < 7) lamps.push({ at: new THREE.Vector3(q.x + l.d.at.x, q.y + def.light.y, q.z + l.d.at.z + (i.wall === 'back' ? 0.3 : 0)), col: `#${new THREE.Color(def.light.col ?? '#ffd9a0').multiplyScalar(0.6).getHexString()}`, r: def.light.r }); }
  const cols = lamps.map((l) => l.col);

  // Dots of light that wander over walls and floor from the mirror ball.
  const N = 70; let dots: THREE.InstancedMesh | null = null; const m4 = new THREE.Matrix4(); const qq = new THREE.Quaternion(); const v = new THREE.Vector3(); const one = new THREE.Vector3(1, 1, 1); const E = new THREE.Euler(); let ballAt: THREE.Vector3 | null = null;
  if (o.ball && !R.open) { const l = layers[0]!; const b = l.order.find((i) => /hol-disco(-trio)?$/.test(i.item)); if (b) { const q = l.f.pose(b); ballAt = new THREE.Vector3(q.x, q.y - 0.7, q.z); const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }); dots = kit.keep(new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 9), mat, N), main.group); dots.frustumCulled = false; dots.visible = false; dots.renderOrder = 5; const c = new THREE.Color(); for (let i = 0; i < N; i++) dots.setColorAt(i, c.set(['#ff9fd8', '#9fd8ff', '#ffe9a8', '#cdb1ff'][i % 4]!)); kit.extra.push(mat, dots); } }
  const shine = (t: number): void => { if (!dots || !ballAt) return; for (let i = 0; i < N; i++) { const a = i * 2.399 + t * (calm() ? 0.05 : 0.28); const e = ((i * 0.618) % 1) * 1.5 - 1.05; v.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const s = Math.min(v.x ? ((v.x > 0 ? 1 : -1) * R.w / 2 - ballAt.x) / v.x : 99, v.y < 0 ? -ballAt.y / v.y : (R.h - ballAt.y) / Math.max(0.01, v.y), v.z ? ((v.z > 0 ? 1 : -1) * R.d / 2 - ballAt.z) / v.z : 99); const x = ballAt.x + v.x * s; const y = ballAt.y + v.y * s; const z = ballAt.z + v.z * s; const side = R.w / 2 - Math.abs(x) < 0.01; const back = z + R.d / 2 < 0.01; if (y < 0.01) E.set(-Math.PI / 2, 0, 0); else if (side) E.set(0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0); else E.set(0, 0, 0); const hide = z > R.d / 2 - 0.02 || y > R.h - 0.02; one.setScalar(hide ? 0.0001 : 0.7 + (i % 3) * 0.35); m4.compose(v.set(x - (side ? Math.sign(x) * 0.02 : 0), y + (y < 0.01 ? 0.03 : 0), z + (back ? 0.02 : 0)), qq.setFromEuler(E), one); dots.setMatrixAt(i, m4); } dots.instanceMatrix.needsUpdate = true; };

  const grow = (m: THREE.Object3D, from: THREE.Vector3, secs = 0.6): void => { const at = m.position.clone(); m.visible = true; kit.play(calm() ? 0.01 : secs, (k) => { const s = k < 1 ? 1 - Math.exp(-k * 6) * Math.cos(k * 11) : 1; m.scale.setScalar(Math.max(0.01, s)); m.position.copy(at).addScaledVector(from, (1 - k) ** 3); }); };
  async function up(): Promise<void> {
    const wait = Math.min(0.26, 4.4 / Math.max(1, layers.reduce((n, l) => n + l.order.length, 0) + own.length));
    for (const m of own) { sfx.pop(); grow(m, new THREE.Vector3(0, lines.includes(m) ? 0.9 : 0, 0)); await kit.pause(wait); if (gone) return; }
    for (const l of layers) for (const i of l.order) {
      l.shown.add(i.id); l.f.set({ ...l.all, items: l.order.filter((q) => l.shown.has(q.id)) }); const live = l.f.lift(i.id); if (!live) continue; const def = ITEMS[i.item]!; const high = def.place === 'hang' || def.place === 'wall'; grow(live.o, new THREE.Vector3(0, high ? 1.1 : def.place === 'small' ? 0.5 : 0, 0)); if (l.shown.size % 2) sfx.pop(); const ball = /hol-disco(-trio)?$/.test(i.item) && def.place === 'hang'; if (ball) spin.push(live.o); else kit.later(1, () => { if (!gone) l.f.settle(i.id); });
      if (def.place === 'floor' && !calm()) kit.fx.burst([l.d.at.x + live.o.position.x, 0.3, l.d.at.z + live.o.position.z], { n: 8, up: 1.6, out: 0.9, size: 0.07, secs: 0.9, cols: col }); await kit.pause(wait); if (gone) return;
    }
    if (dots) dots.visible = true; sfx.sparkle();
  }
  function down(fast = false): void {
    if (gone) return; gone = true; for (const f of stop) f(); for (const l of lamps) { const i = w.extraLamps.indexOf(l); if (i >= 0) w.extraLamps.splice(i, 1); } if (fast) { for (const l of layers) l.f.dispose(); return; }
    untuck(); const all: THREE.Object3D[] = [...own, ...layers.map((l) => l.f.root)]; if (dots) { dots.visible = false; kit.drop(dots); } kit.play(calm() ? 0.01 : 0.45, (k) => { for (const m of all) m.scale.setScalar(Math.max(0.001, 1 - k * k)); }, () => { for (const m of own) kit.drop(m); for (const l of layers) l.f.dispose(); }); main['ground']();
  }
  Object.assign(me_, {
    plates: plateList, mid: open.at, strip, lamps, up, down, block, items: layers.flatMap((l) => l.order.map((i) => ({ item: i.item, col: i.col }))).filter((x, i, a) => a.findIndex((y) => y.item === x.item) === i),
    dark: (k) => { light = k; lamps.forEach((l, i) => { l.col = k >= 1 ? cols[i]! : `#${new THREE.Color(cols[i]).multiplyScalar(k).getHexString()}`; }); if (dots) dots.visible = k > 0.5; for (const m of lines) m.visible = k > 0.5; },
    tick: (dt, t) => { if (gone) return; for (const l of layers) { l.f.asleep = !l.d.group.visible; l.f.update(dt, t); } for (const m of spin) m.rotation.y += dt * 0.5 * light; if (dots?.visible) shine(t); if (lamps.length && !w.extraLamps.includes(lamps[0]!)) w.extraLamps.push(...lamps); },
  } satisfies Omit<Decor, 'also'>); return me_;
}
