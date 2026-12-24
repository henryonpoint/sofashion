import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ItemDef, PlaceDef, PropDef, Season } from '../game/types';
import { paint, toy, toyGlass, toyGlow, toyMaterial, toyPane, toyWater } from './material';
import { patternTexture } from './patterns';
import { Shadows } from './shadows';
import { buildParts, COLSETS, resolveColor } from './shapes';

/** The whole item library, from every items-*.json file. */
export const ITEMS: Record<string, ItemDef> = {};
for (const list of Object.values(import.meta.glob<ItemDef[]>('../data/items-*.json', { eager: true, import: 'default' }))) for (const d of list) ITEMS[d.id] = d;

/** Moving-group names with their own look. Any other group is ordinary painted plastic. */
const SKIN: Record<string, THREE.Material> = { glow: toyGlow, glass: toyGlass, pane: toyPane, water: toyWater };
const D = Math.PI / 180;
/** Metres along the street per merged piece, so what is off screen is skipped. */
const CHUNK = 14;

export function slotsOf(def: ItemDef | undefined, col: PropDef['col']): string[] {
  if (Array.isArray(col)) return col;
  const set = def ? COLSETS[def.cols] : undefined; return set?.[(col ?? 0) % set.length] ?? ['#ffffff'];
}
/** Things off the floor get no painted fade towards it. */
export const lofty = (d: ItemDef | undefined): boolean => d?.place === 'wall' || d?.place === 'hang' || d?.place === 'rug';
/** One separate object made of parts, with a child mesh per moving group (`userData.g` is the group's name). */
export function buildProp(p: Pick<PropDef, 'use' | 'parts' | 'col'>): THREE.Group {
  const def = p.use ? ITEMS[p.use] : undefined; if (p.use && !def) throw new Error(`Unknown item "${p.use}"`);
  const out = new THREE.Group();
  for (const [g, geo] of buildParts(p.parts ?? def!.parts, slotsOf(def, p.col), !lofty(def))) { const m = new THREE.Mesh(geo, SKIN[g] ?? toy); m.userData.g = g; out.add(m); }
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
  const made = new Map<string, Map<string, THREE.BufferGeometry>>();
  const flat = (w: number, d: number, name: string, a: string, b: string): THREE.Mesh => {
    const { map, size } = patternTexture(name, a, b); const m = toyMaterial({ map, rep: [w / size, d / size] }); own.push(m);
    const g = paint(new THREE.PlaneGeometry(w, d), '#ffffff'); own.push(g); return new THREE.Mesh(g, m);
  };
  (def.ground ?? []).forEach((g, i) => {
    const [x0, z0, x1, z1] = g.r; const c = resolveColor(g.c, []); const c2 = g.c2 ? resolveColor(g.c2, []) : c;
    const m = flat(x1 - x0, z1 - z0, g.pat ?? 'plain', c, c2); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, -0.03 + i * 0.0015, (z0 + z1) / 2); m.renderOrder = -5; root.add(m);
  });
  if (def.room && !def.room.bare) {
    const r = def.room; const v = new THREE.Vector3(r.w, r.h, r.d); const trim = resolveColor(r.trim ?? 'white', []);
    const side = (w: number, h: number, name: string | undefined, a: string, b: string | undefined): THREE.Mesh => {
      const A = resolveColor(a, []); const { map, size } = patternTexture(name ?? 'plain', A, b ? resolveColor(b, []) : A);
      const m = toyMaterial({ map, rep: [w / size, h / size], room: v }); const g = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); own.push(m, g); return new THREE.Mesh(g, m);
    };
    const fl = side(r.w, r.d, r.floorPat, r.floor, r.floor2); fl.rotation.x = -Math.PI / 2; root.add(fl);
    const back = side(r.w, r.h, r.wallPat, r.wall, r.wall2); back.position.set(0, r.h / 2, -r.d / 2); root.add(back);
    for (const s of [-1, 1]) { const m = side(r.d, r.h, r.wallPat, r.wall, r.wall2); m.position.set(s * r.w / 2, r.h / 2, 0); m.rotation.y = -s * Math.PI / 2; root.add(m); }
    // Skirting board, and the cut edges of the dollhouse.
    const T = 0.16; const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string): void => { const g = paint(new THREE.BoxGeometry(w, h, d).toNonIndexed(), c); g.deleteAttribute('uv'); g.translate(x, y, z); pile('0|', g); };
    const pile = (k: string, g: THREE.BufferGeometry): void => { const l = piles.get(k); if (l) l.push(g); else piles.set(k, [g]); };
    box(r.w, 0.12, 0.04, 0, 0.06, -r.d / 2 + 0.02, trim);
    for (const s of [-1, 1]) { box(0.04, 0.12, r.d, s * (r.w / 2 - 0.02), 0.06, 0, trim); box(T, r.h + T, r.d + T, s * (r.w / 2 + T / 2), r.h / 2, -T / 2, trim); }
    box(r.w + T * 2, T, T, 0, r.h + T / 2, -r.d / 2 - T / 2, trim); box(r.w + T * 2, 0.22, r.d + T, 0, -0.112, -T / 2, trim);
  }
  def.props.forEach((p, n) => {
    if (p.season && !p.season.includes(season)) return;
    const item = p.use ? ITEMS[p.use] : undefined; if (p.use && !item) throw new Error(`${def.id}: unknown item "${p.use}"`);
    const slots = slotsOf(item, p.col); const key = `${p.use ?? `#${n}`}|${slots.join()}`;
    let geos = made.get(key); if (!geos) { geos = buildParts(p.parts ?? item!.parts, slots, !lofty(item)); made.set(key, geos); }
    const box = new THREE.Box3(); for (const g of geos.values()) box.union(g.boundingBox!);
    const [bw, bd] = sizeOf(p, box); const alone = !!(p.id || p.anim);
    for (const s of spots(p)) {
      const onFloor = s.y + box.min.y * s.k < 0.4 && item?.place !== 'wall' && item?.place !== 'hang';
      if (onFloor && item?.place !== 'rug' && p.block !== false && (Array.isArray(p.block) || box.max.y * s.k + s.y > 0.12)) blocks.push({ x: s.x, z: s.z, w: bw, d: bd, ry: s.ry });
      if (onFloor && p.shadow !== false && item?.place !== 'rug') { const hw = (box.max.x - box.min.x) * s.k / 2; const hd = (box.max.z - box.min.z) * s.k / 2; shadows.add(s.x, 0.012 + s.y, s.z, hw, hd, s.ry, Math.min(hw, hd) * 0.6, 0.2); }
      if (alone) {
        const o = new THREE.Group(); for (const [g, geo] of geos) { const m = new THREE.Mesh(geo, SKIN[g] ?? toy); m.userData.g = g; o.add(m); }
        o.position.set(s.x, s.y, s.z); o.rotation.y = s.ry; o.scale.setScalar(s.k); root.add(o);
        if (p.id) props.set(p.id, o); if (p.anim) moving.push({ o, how: p.anim, ry: s.ry, y: s.y, seed: n * 1.7 + s.x });
      } else {
        const m = new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.ry, 0)), new THREE.Vector3(s.k, s.k, s.k));
        for (const [g, geo] of geos) { const k = `${Math.floor(s.x / CHUNK)}|${g in SKIN ? g : ''}`; const c = geo.clone().applyMatrix4(m); const l = piles.get(k); if (l) l.push(c); else piles.set(k, [c]); }
      }
    }
    if (alone) for (const g of geos.values()) own.push(g); else own.push({ dispose: () => { for (const g of geos!.values()) g.dispose(); } });
  });
  for (const [k, list] of piles) {
    const g = mergeGeometries(list)!; for (const l of list) l.dispose(); g.computeBoundingSphere(); own.push(g);
    const kind = k.slice(k.indexOf('|') + 1); const m = new THREE.Mesh(g, SKIN[kind] ?? toy); if (kind === 'glass') m.renderOrder = 3; root.add(m);
  }
  shadows.end(); root.add(shadows.mesh); own.push(shadows.mesh.geometry, shadows.mesh);
  return { root, props, moving, blocks, dispose: () => { for (const o of own) o.dispose(); root.removeFromParent(); } };
}
