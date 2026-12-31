import * as THREE from 'three';
import SHEET from '../data/posters.json';
import type { ItemDef, Part, PropDef } from '../game/types';
import { toyMaterial } from './material';
import { forgetPaintings, paintOn } from './paintings';
import { picUrl } from './pics';

/** All posters are one big picture (tools/posters.cjs) and one material, so a wall of them is drawn in one go. It is fetched when the first poster comes into view. */
const AT = SHEET.at as unknown as Record<string, [x: number, y: number, w: number, h: number]>;
/** The color of the paper, until the picture is here. */
const paper = new THREE.DataTexture(new Uint8Array([238, 226, 200, 255]), 1, 1); paper.needsUpdate = true;
export const toyPoster = toyMaterial({ map: paper });
const map = toyPoster.uniforms.uMap as THREE.IUniform<THREE.Texture>;
let job: Promise<void> | null = null; let turn = 0; let again = 0;

/** Fetch the picture, once. Resolves when it can be seen, or when it could not be fetched. */
export function fetchPosters(): Promise<void> {
  if (job) return job; const mine = ++turn;
  job = (async () => {
    try {
      const r = await fetch(picUrl('posters.webp')); if (!r.ok) throw new Error(String(r.status));
      // A weak device gets it at half the size.
      const lite = (() => { try { return sessionStorage.getItem('lite') === '1'; } catch { return false; } })(); const k = lite ? 0.5 : 1;
      const pic = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', ...(lite ? { resizeWidth: SHEET.w * k, resizeHeight: SHEET.h * k, resizeQuality: 'high' as const } : {}) }); if (mine !== turn) { pic.close(); return; }
      const t = new THREE.Texture(pic); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; map.value = t;
    } catch { if (mine === turn) { job = null; again = performance.now() + 8000; } }
  })(); return job;
}
toyPoster.onBeforeRender = () => { if (!job && performance.now() > again) void fetchPosters(); };
/** Give the memory back. Whoever hangs a poster next gets the picture again, from the store on the device. */
export function forgetPosters(): void { forgetPaintings(); if (!job) return; turn++; job = null; const t = map.value; map.value = paper; if (t !== paper) { t.dispose(); (t.image as ImageBitmap).close(); } }

/** The parts of a thing in one color choice: a frame, tape or clips. Everything keeps its place in the list. */
export function hangPart(def: ItemDef, col: PropDef['col']): Part[] {
  const how = def.hung?.[(typeof col === 'number' ? col : 0) % def.hung.length]; return how ? def.parts.map((p) => (p.only && !p.only.split(' ').includes(how) ? { ...p, off: true } : p)) : def.parts;
}
/** Lay the right piece of the big picture on the paper of a poster. */
export function printOn(def: ItemDef | undefined, geos: Map<string, THREE.BufferGeometry>): Map<string, THREE.BufferGeometry> {
  paintOn(def?.id, geos); const g = geos.get('art'); const r = def && AT[def.id]; if (!g || !r) return geos; const b = g.boundingBox!; const p = g.attributes.position!; const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (r[0] + (p.getX(i) - b.min.x) / (b.max.x - b.min.x) * r[2]) / SHEET.w; uv[i * 2 + 1] = 1 - (r[1] + (b.max.y - p.getY(i)) / (b.max.y - b.min.y) * r[3]) / SHEET.h; }
  // The print brings its own colors, so no shading from the floor up.
  const c = g.attributes.color!.array as Uint8Array; for (let i = 0; i < c.length; i++) c[i] = i % 4 === 3 ? 0 : 255;
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geos;
}
