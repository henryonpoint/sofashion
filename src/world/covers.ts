import * as THREE from 'three';
import { store } from '../store';
import { CH, CW, drawCover, prepare, type Cover } from '../view/cover';
import { paint, toyMaterial } from '../view/material';
import type { Place } from './world';

/** Covers that hang on the walls until she has made her own. */
const SHOW: { c: Cover; big: string }[] = [
  { c: { bg: 0, pal: 0, pose: 0, heads: ['k-lipstick', 'k-gem'], stickers: [] }, big: 't-dress' }, { c: { bg: 4, pal: 2, pose: 0, heads: ['k-bow', 'k-banana'], stickers: [] }, big: 'k-heel' },
  { c: { bg: 6, pal: 3, pose: 0, heads: ['k-crown', 't-cat'], stickers: [] }, big: 'k-shades' }, { c: { bg: 7, pal: 4, pose: 0, heads: ['k-lips', 't-donut'], stickers: [] }, big: 'k-hat' }, { c: { bg: 3, pal: 5, pose: 0, heads: ['k-rainbow', 'k-heel'], stickers: [] }, big: 'k-gem' },
];
const drawn = new Map<number, HTMLCanvasElement>();
/** The picture for one frame: her newest cover first, then older ones, then the magazine's own. */
export async function coverFor(i: number): Promise<CanvasImageSource> {
  const l = store.get().covers; const mine = l[l.length - 1 - i]; if (mine) { const im = new Image(); im.src = mine; try { await im.decode(); return im; } catch { /* a broken picture: show one of the others */ } }
  const n = i % SHOW.length; let c = drawn.get(n); if (!c) { const s = SHOW[n]!; await prepare({ ...s.c, heads: [...s.c.heads, s.big] }); c = document.createElement('canvas'); c.width = CW; c.height = CH; drawCover(c.getContext('2d')!, s.c, null, s.big); drawn.set(n, c); } return c;
}
export interface Hung { mesh: THREE.Mesh; show(i: number): Promise<void> }
/** A flat picture w × h metres that can show any cover. Belongs to the place: it is thrown away when she leaves. */
export function poster(p: Place, w: number, h: number): Hung {
  const c = document.createElement('canvas'); c.width = 240; c.height = 320; const x = c.getContext('2d')!; x.fillStyle = '#ffd3e4'; x.fillRect(0, 0, 240, 320); x.imageSmoothingQuality = 'high';
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const mat = toyMaterial({ map, soft: true }); const geo = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); const mesh = new THREE.Mesh(geo, mat); let gone = false;
  p.leave(() => { gone = true; map.dispose(); mat.dispose(); geo.dispose(); });
  return { mesh, show: async (i) => { const im = await coverFor(i); if (gone) return; x.drawImage(im, 0, 0, 240, 320); map.needsUpdate = true; } };
}
/** Fill every gold frame here (props named cover0, cover1 …). Call the answer again after she has made a new cover. */
export function hangCovers(p: Place): () => Promise<void> {
  const all: Hung[] = []; for (let i = 0; ; i++) { const o = p.built.props.get(`cover${i}`); if (!o) break; const q = poster(p, 0.76, 1.0); q.mesh.position.z = 0.05; o.add(q.mesh); all.push(q); }
  const fill = async (): Promise<void> => { await Promise.all(all.map((q, i) => q.show(i))); }; void fill(); return fill;
}
