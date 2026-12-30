import * as THREE from 'three';
import { fabricId } from '../game/restyle';
import { store } from '../store';
import { uMine } from './material';
import { paintingsFrom, worksFrom } from './paintings';
import { MINE } from './shapes';

/** Her own fabrics for furniture and curtains: one small picture with a layer for each, so using them adds no draws. */
const S = 128; const LAYERS = 12; let data: Uint8Array<ArrayBuffer> | null = null; let seen: string[] | null = null;
function load(): void {
  const list = store.get().fabrics; if (list === seen) return; seen = list; if (!list.length) return; const ids = list.map(fabricId);
  if (!data) { data = new Uint8Array(S * S * 4 * LAYERS); const t = new THREE.DataArrayTexture(data, S, S, LAYERS); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; uMine.value = t; }
  MINE.forEach((m, i) => { if (m && !ids.includes(m)) MINE[i] = undefined; });
  ids.forEach((id, i) => {
    if (MINE.includes(id)) return; let n = 0; while (MINE[n]) n++; if (n >= LAYERS) return; MINE[n] = id; data!.fill(0, n * S * S * 4, (n + 1) * S * S * 4); const im = new Image();
    im.onload = () => { if (MINE[n] !== id) return; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0, S, S); data!.set(x.getImageData(0, 0, S, S).data, n * S * S * 4); uMine.value!.needsUpdate = true; }; im.src = list[i]!;
  });
}
load(); store.sub(load); paintingsFrom(() => store.get().paintings); worksFrom(() => store.get().framed);
/** Every fabric she can put on furniture, the newest first, with its picture. */
export const mine = (): { f: `mine-${string}`; pic: string }[] => { load(); return store.get().fabrics.map((pic) => ({ f: `mine-${fabricId(pic)}` as const, pic })).reverse(); };
