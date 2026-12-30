import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALL_DISHES, dishColors, dishItem } from '../game/dishes';
import { colorsOf, onPieces, toItem } from '../game/pieces';
import type { GroundDef, ItemDef, Own, PlaceDef, PropDef, Season } from '../game/types';
import { paint, toy, toyMade, toyBrick, toyGlass, toyGlow, toyHalo, toyMaterial, toyNeon, toyOut, toyPane, toySway, toyWater } from './material';
import { patternTexture } from './patterns';
import { toyPainting } from './paintings';
import { hangPart, printOn, toyPoster } from './posters';
import { Shadows } from './shadows';
import { buildParts, COLSETS, resolveColor } from './shapes';

/** The whole item library, from every items-*.json file. */
export const ITEMS: Record<string, ItemDef> = {};
for (const list of Object.values(import.meta.glob<ItemDef[]>('../data/items-*.json', { eager: true, import: 'default' }))) for (const d of list) ITEMS[d.id] = d;
/** Plates she can paint in Italy. They can be looked up, but are in no list: the tray shows only those she has painted. */
for (const id of ALL_DISHES) { let d: ItemDef | undefined; Object.defineProperty(ITEMS, id, { get: () => (d ??= dishItem(id)), enumerable: false }); } for (let i = 0; i < 5; i++) COLSETS[`dish-${i}`] = dishColors(i);
/** The furniture she designed herself, kept in step with her designs. */
const hers = new Set<string>();
onPieces((l) => { for (const id of hers) { delete ITEMS[id]; delete COLSETS[id]; } hers.clear(); for (const p of l) { ITEMS[p.id] = toItem(p); COLSETS[p.id] = [colorsOf(p)]; hers.add(p.id); } });

/** Moving-group names with their own look. Any other group is ordinary painted plastic. */
const SKIN: Record<string, THREE.Material> = { glow: toyGlow, glass: toyGlass, pane: toyPane, water: toyWater, brick: toyBrick, neon: toyNeon, halo: toyHalo, sway: toySway, art: toyPoster, mine: toyPainting };
const D = Math.PI / 180;
/** Outdoors the camera always looks up the page, so faces that point away from it are never seen: leave them out (about a quarter of a street). */
function facing(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.attributes.position!; const a = new THREE.Vector3(); const b = new THREE.Vector3(); const c = new THREE.Vector3(); const keep: number[] = [];
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); if (b.cross(c).normalize().z > -0.66) keep.push(i, i + 1, i + 2); }
  if (keep.length === p.count) return g;
  const out = new THREE.BufferGeometry(); for (const [n, q] of Object.entries(g.attributes)) { const k = q.itemSize; const from = q.array; const to = new (from.constructor as Float32ArrayConstructor)(keep.length * k); keep.forEach((v, i) => { for (let j = 0; j < k; j++) to[i * k + j] = from[v * k + j]!; }); out.setAttribute(n, new THREE.BufferAttribute(to, k, q.normalized)); }
  g.dispose(); return out;
}
/** Metres across per merged piece, so what is off screen is skipped. A room is always seen nearly whole. */
const CHUNK = { room: 14, street: 9 };

export function slotsOf(def: ItemDef | undefined, col: PropDef['col']): string[] {
  if (Array.isArray(col)) return col;
  const set = def ? COLSETS[def.cols] : undefined; return set?.[(col ?? 0) % set.length] ?? ['#ffffff'];
}
/** Things off the floor get no painted fade towards it. */
export const lofty = (d: ItemDef | undefined): boolean => d?.place === 'wall' || d?.place === 'hang' || d?.place === 'rug';
/** One separate object made of parts, with a child mesh per moving group (`userData.g` is the group's name). */
export function buildProp(p: Pick<PropDef, 'use' | 'parts' | 'col'> & { own?: Own }): THREE.Group {
  const def = p.use ? ITEMS[p.use] : undefined; if (p.use && !def) throw new Error(`Unknown item "${p.use}"`);
  const out = new THREE.Group();
  for (const [g, geo] of printOn(def, buildParts(p.parts ?? hangPart(def!, p.col), slotsOf(def, p.col), !lofty(def), false, p.own))) { const m = new THREE.Mesh(geo, SKIN[g] ?? (/^glow\d$/.test(g) ? toyGlow : toyMade)); m.userData.g = g; out.add(m); }
  return out;
}
export function sizeOf(p: PropDef, box: THREE.Box3): [number, number] {
  const def = p.use ? ITEMS[p.use] : undefined; const k = p.sc ?? 1;
  if (Array.isArray(p.block)) return p.block;
  return def ? [def.size[0] * k, def.size[2] * k] : [(box.max.x - box.min.x) * k, (box.max.z - box.min.z) * k];
}
const spots = (p: PropDef): { x: number; y: number; z: number; ry: number; k: number }[] => (p.many
  ? p.many.map((m) => ({ x: m[0]!, y: 0, z: m[1]!, ry: (m[2] ?? p.ry ?? 0) * D, k: m[3] ?? p.sc ?? 1 }))
  : [{ x: p.at?.[0] ?? 0, y: p.at?.length === 3 ? p.at[1] : 0, z: (p.at?.length === 3 ? p.at[2] : p.at?.[1]) ?? 0, ry: (p.ry ?? 0) * D, k: p.sc ?? 1 }]);

/** Flat ground of any outline: a filled shape with a painted rim (alpha 1 at the edge), or a ribbon along a path. Lies at y = 0. */
export function groundShape(d: Pick<GroundDef, 'r' | 'pts' | 'w'>, hex: string): THREE.BufferGeometry {
  const pos: number[] = []; const rim: number[] = []; const v = (x: number, z: number, a: number): void => { pos.push(x, 0, z); rim.push(a); };
  if (d.r) { const [x0, z0, x1, z1] = d.r; for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z0], [x0, z1], [x1, z1]] as const) v(x, z, 0); }
  else {
    const c = new THREE.CatmullRomCurve3((d.pts ?? []).map((q) => new THREE.Vector3(q[0], 0, q[1])), !d.w, 'centripetal'); const N = (d.pts?.length ?? 2) * 7; const P = c.getSpacedPoints(N);
    if (d.w) {
      const side = P.map((_, i) => { const t = c.getTangentAt(i / N); return [-t.z * d.w! / 2, t.x * d.w! / 2] as const; });
      for (let i = 0; i < N; i++) { const a = P[i]!; const b = P[i + 1]!; const [ax, az] = side[i]!; const [bx, bz] = side[i + 1]!; v(a.x + ax, a.z + az, 1); v(a.x - ax, a.z - az, 1); v(b.x + bx, b.z + bz, 1); v(b.x + bx, b.z + bz, 1); v(a.x - ax, a.z - az, 1); v(b.x - bx, b.z - bz, 1); }
    } else {
      const m = new THREE.Vector3(); for (let i = 0; i < N; i++) m.add(P[i]!); m.divideScalar(N); const at = (p: THREE.Vector3, k: number): void => { v(m.x + (p.x - m.x) * k, m.z + (p.z - m.z) * k, k); };
      for (let i = 0; i < N; i++) { const a = P[i]!; const b = P[i + 1]!; let k0 = 0; for (const k of [0.6, 0.85, 1]) { at(a, k0); at(b, k); at(a, k); if (k0) { at(a, k0); at(b, k0); at(b, k); } k0 = k; } }
    }
  }
  // Always facing up, whichever way round the points were given.
  for (let i = 0; i < pos.length; i += 9) if ((pos[i + 3]! - pos[i]!) * (pos[i + 8]! - pos[i + 2]!) - (pos[i + 5]! - pos[i + 2]!) * (pos[i + 6]! - pos[i]!) > 0) for (let j = 0; j < 3; j++) { const t = pos[i + 3 + j]!; pos[i + 3 + j] = pos[i + 6 + j]!; pos[i + 6 + j] = t; if (!j) { const u = rim[i / 3 + 1]!; rim[i / 3 + 1] = rim[i / 3 + 2]!; rim[i / 3 + 2] = u; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); paint(g, hex);
  const col = g.attributes.color!; for (let i = 0; i < rim.length; i++) col.setW(i, rim[i]!); return g;
}

export interface Built {
  root: THREE.Group;
  /** Props with an id, a moving part or a gentle movement. */
  props: Map<string, THREE.Group>;
  moving: { o: THREE.Group; how: NonNullable<PropDef['anim']>; ry: number; y: number; seed: number }[];
  blocks: { x: number; z: number; w: number; d: number; ry: number }[];
  dispose(): void;
}
/** Turn a place file into as few meshes as possible. */
export function buildPlace(def: PlaceDef, season: Season): Built {
  const root = new THREE.Group(); const props: Built['props'] = new Map(); const moving: Built['moving'] = []; const blocks: Built['blocks'] = [];
  const own: { dispose(): void }[] = []; const piles = new Map<string, THREE.BufferGeometry[]>(); const shadows = new Shadows(); shadows.begin();
  const made = new Map<string, Map<string, THREE.BufferGeometry>>(); const plain = def.kind === 'street' ? toyOut : toyMade;
  const flat = (w: number, d: number, name: string, a: string, b: string): THREE.Mesh => {
    const { map, size } = patternTexture(name, a, b); const m = toyMaterial({ map, rep: [w / size, d / size] }); own.push(m);
    const g = paint(new THREE.PlaneGeometry(w, d), '#ffffff'); own.push(g); return new THREE.Mesh(g, m);
  };
  // Plain ground becomes one mesh; patterned rectangles and water are one each.
  const land: THREE.BufferGeometry[] = [];
  (def.ground ?? []).forEach((g, i) => {
    if (g.season && !g.season.includes(season)) return;
    const c = resolveColor(g.c, []); const c2 = g.c2 ? resolveColor(g.c2, []) : c; const y = -0.03 + i * 0.0015;
    if (g.r && g.pat) { const [x0, z0, x1, z1] = g.r; const m = flat(x1 - x0, z1 - z0, g.pat, c, c2); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.renderOrder = -5; root.add(m); return; }
    const q = groundShape(g, c).translate(0, y, 0); if (g.water) { const m = new THREE.Mesh(q, toyWater); m.renderOrder = -4; own.push(q); root.add(m); } else land.push(q);
  });
  if (land.length) { const g = mergeGeometries(land)!; for (const l of land) l.dispose(); own.push(g); const m = new THREE.Mesh(g, toy); m.renderOrder = -6; root.add(m); }
  if (def.room && !def.room.bare) {
    const r = def.room; const v = new THREE.Vector3(r.w, r.h, r.d); const trim = resolveColor(r.trim ?? 'white', []);
    const side = (w: number, h: number, name: string | undefined, a: string, b: string | undefined): THREE.Mesh => {
      const A = resolveColor(a, []); const { map, size } = patternTexture(name ?? 'plain', A, b ? resolveColor(b, []) : A);
      const m = toyMaterial({ map, rep: [w / size, h / size], room: v }); const g = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); own.push(m, g); return new THREE.Mesh(g, m);
    };
    const fl = side(r.w, r.d, r.floorPat, r.floor, r.floor2); fl.rotation.x = -Math.PI / 2; root.add(fl);
    const back = side(r.w, r.h, r.wallPat, r.wall, r.wall2); back.position.set(0, r.h / 2, -r.d / 2); root.add(back);
    for (const s of [-1, 1]) { const m = side(r.d, r.h, r.wallPat, r.wall, r.wall2); m.position.set(s * (r.w / 2 - 0.004), r.h / 2, 0); m.rotation.y = -s * Math.PI / 2; root.add(m); }
    // Skirting board, and the cut edges of the dollhouse.
    const T = 0.16; const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string): void => { const g = paint(new THREE.BoxGeometry(w, h, d).toNonIndexed(), c); g.deleteAttribute('uv'); g.translate(x, y, z); pile('0|', g); };
    const pile = (k: string, g: THREE.BufferGeometry): void => { const l = piles.get(k); if (l) l.push(g); else piles.set(k, [g]); };
    box(r.w, 0.12, 0.04, 0, 0.06, -r.d / 2 + 0.02, trim);
    for (const s of [-1, 1]) { box(0.04, 0.12, r.d, s * (r.w / 2 - 0.02), 0.06, 0, trim); box(T, r.h + T, r.d + T, s * (r.w / 2 + T / 2 + 0.006), r.h / 2, -T / 2, trim); }
    box(r.w + T * 2, T, T, 0, r.h + T / 2, -r.d / 2 - T / 2, trim); box(r.w + T * 2, 0.22, r.d + T, 0, -0.112, -T / 2, trim);
  }
  def.props.forEach((p, n) => {
    if (p.season && !p.season.includes(season)) return;
    const item = p.use ? ITEMS[p.use] : undefined; if (p.use && !item) throw new Error(`${def.id}: unknown item "${p.use}"`);
    const slots = slotsOf(item, p.col); const key = `${p.use ?? `#${n}`}|${slots.join()}`;
    let geos = made.get(key); if (!geos) { geos = printOn(item, buildParts(p.parts ?? hangPart(item!, p.col), slots, !lofty(item), false, undefined, n)); made.set(key, geos); }
    const box = new THREE.Box3(); for (const [k, g] of geos) if (k !== 'halo') box.union(g.boundingBox!);
    // Leaves cast a smaller, softer shadow than something solid.
    const airy = geos.has('sway') ? 0.7 : 1;
    const [bw, bd] = sizeOf(p, box); const alone = !!(p.id || p.anim);
    for (const s of spots(p)) {
      const onFloor = s.y + box.min.y * s.k < 0.4 && item?.place !== 'wall' && item?.place !== 'hang';
      if (onFloor && item?.place !== 'rug' && p.block !== false && (Array.isArray(p.block) || box.max.y * s.k + s.y > 0.12)) blocks.push({ x: s.x, z: s.z, w: bw, d: bd, ry: s.ry });
      if (onFloor && p.shadow !== false && item?.place !== 'rug') { const hw = (box.max.x - box.min.x) * s.k / 2 * airy; const hd = (box.max.z - box.min.z) * s.k / 2 * airy; shadows.add(s.x, 0.012 + s.y, s.z, hw, hd, s.ry, Math.min(hw, hd) * 0.6, 0.2); }
      if (alone) {
        const o = new THREE.Group(); for (const [g, geo] of geos) { const m = new THREE.Mesh(geo, SKIN[g] ?? plain); m.userData.g = g; if (g === 'halo') m.renderOrder = 4; o.add(m); }
        o.position.set(s.x, s.y, s.z); o.rotation.y = s.ry; o.scale.setScalar(s.k); root.add(o);
        if (p.id) props.set(p.id, o); if (p.anim) moving.push({ o, how: p.anim, ry: s.ry, y: s.y, seed: n * 1.7 + s.x });
      } else {
        const m = new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.ry, 0)), new THREE.Vector3(s.k, s.k, s.k));
        for (const [g, geo] of geos) { const k = `${def.seams ? def.seams.filter((q) => q < s.x).length : Math.floor(s.x / CHUNK[def.kind])}|${g in SKIN ? g : ''}`; const c = geo.clone().applyMatrix4(m); const l = piles.get(k); if (l) l.push(c); else piles.set(k, [c]); }
      }
    }
    if (alone) for (const g of geos.values()) own.push(g); else own.push({ dispose: () => { for (const g of geos!.values()) g.dispose(); } });
  });
  for (const [k, list] of piles) {
    let g = mergeGeometries(list)!; for (const l of list) l.dispose(); if (def.kind === 'street' && !g.index && !k.endsWith('halo')) g = facing(g); g.computeBoundingSphere(); own.push(g);
    const kind = k.slice(k.indexOf('|') + 1); const m = new THREE.Mesh(g, SKIN[kind] ?? plain); if (kind === 'glass' || kind === 'halo') m.renderOrder = kind === 'halo' ? 4 : 3; root.add(m);
  }
  shadows.end(); root.add(shadows.mesh); own.push(shadows.mesh.geometry, shadows.mesh);
  return { root, props, moving, blocks, dispose: () => { for (const o of own) o.dispose(); root.removeFromParent(); } };
}
