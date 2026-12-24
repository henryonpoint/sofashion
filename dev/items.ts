// Draws items one at a time for tools/item-thumbs.cjs. Not part of the game.
import * as THREE from 'three';
import { shelfOf, SHELVES } from '../src/game/catalog';
import { FINISHES } from '../src/game/restyle';
import { buildLook, type RoomLook } from '../src/game/placement';
import type { ItemDef, Own, RoomDef } from '../src/game/types';
import { Furniture } from '../src/view/furniture';
import { Shell } from '../src/view/shell';
import { LOOKS, OUTDOOR_LOOKS } from '../src/world/decorate';
import { buildProp, ITEMS } from '../src/view/build';
import { sample, SURFACES } from '../src/view/openings';
import { patternPicture } from '../src/view/patterns';
import { setLight, world } from '../src/view/material';
import { fetchPosters } from '../src/view/posters';

interface Job { key: string; styles: string[]; file: string; col?: number; own?: Own }
const files = import.meta.glob<{ id: string }[]>('../src/data/items-*.json', { eager: true, import: 'default' }); const fileOf = new Map<string, string>();
for (const [f, l] of Object.entries(files)) for (const d of l) fileOf.set(d.id, f.slice(f.lastIndexOf('-') + 1, -5));
const shelfOrder = (d: ItemDef): number => SHELVES.findIndex((s) => s.id === shelfOf(d)[0]);
const jobs: Job[] = Object.values(ITEMS).filter((d) => d.cat !== 'street').sort((a, b) => shelfOrder(a) - shelfOrder(b)).map((d) => ({ key: d.id, styles: d.styles, file: fileOf.get(d.id)! }));
for (const k of ['window', 'curtain', 'door'] as const) for (const d of SURFACES[k]) jobs.push({ key: `${k}:${d.id}`, styles: [k], file: k });
const c = document.createElement('canvas'); const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
setLight('day', true); world.uHero.value.w = 0;
const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); const scene = new THREE.Scene();
function shot(j: Job, N: number): void {
  const def = ITEMS[j.key]; const flat = !def || def.place === 'wall';
  const o = def ? buildProp({ use: j.key, col: j.col ?? 0, own: j.own }) : sample(j.key.split(':')[0] as 'door', j.key.split(':')[1]!, j.col ?? 0); for (const m of [...o.children]) if (m.userData.g === 'halo') o.remove(m); scene.clear(); scene.add(o);
  const box = new THREE.Box3().setFromObject(o); const mid = box.getCenter(new THREE.Vector3()); const rug = def?.place === 'rug';
  const dir = (flat ? new THREE.Vector3(0.28, 0.16, 1) : rug ? new THREE.Vector3(0.1, 1.3, 1) : new THREE.Vector3(0.55, 0.5, 1)).normalize();
  // Fit all eight corners in the picture.
  const up = new THREE.Vector3(0, 1, 0); const right = new THREE.Vector3().crossVectors(up, dir).normalize(); const top = new THREE.Vector3().crossVectors(dir, right);
  let half = 0.02; const P = new THREE.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  o.traverse((m) => { const g = (m as THREE.Mesh).geometry; if (!g) return; m.updateWorldMatrix(true, false); const a = g.attributes.position!; for (let i = 0; i < a.count; i += 3) { P.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).sub(mid); const x = P.dot(right); const y = P.dot(top); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  half = Math.max(x1 - x0, y1 - y0) / 2 * 1.08; mid.addScaledVector(right, (x0 + x1) / 2).addScaledVector(top, (y0 + y1) / 2);
  const d = half / Math.tan(10 * Math.PI / 180) + box.getSize(P).length() * 0.3; cam.position.copy(mid).addScaledVector(dir, d); cam.lookAt(mid); r.setSize(N * 2, N * 2, false); r.setClearColor(0, 0); r.render(scene, cam);
  o.traverse((m) => (m as THREE.Mesh).geometry?.dispose());
}
// ---------- Rooms ----------
const rooms = Object.values(import.meta.glob<RoomDef>('../src/data/rooms/*.json', { eager: true, import: 'default' })); const byId = (id: string): RoomDef => rooms.find((r) => r.id === id)!;
/** The room each kind of look is photographed in. A kind without a room gets a small plain one. */
function roomFor(kind: string): RoomDef {
  const want: Record<string, string> = { studio: 'home', living: 'loft', bed: 'loft-bed', open: 'cottage-garden' }; const plain = { ...byId('loft-bed'), id: 'test', kind: kind as 'bed', ...(kind === 'powder' ? { w: 2.6, d: 4 } : {}), clear: [] };
  const r = byId(want[kind] ?? '') ?? rooms.find((q) => q.kind === kind) ?? plain; return { ...r, at: [0, 0], gaps: undefined, inner: undefined };
}
const wide = new THREE.PerspectiveCamera(24, 1, 0.1, 80); const PW = 252; const PH = 236;
/** One look in one kind of room. False when the look has no furniture for it. */
function roomShot(l: RoomLook, room: RoomDef): boolean {
  let s; try { s = buildLook(l, room, ITEMS, (n) => `i${n}`); } catch (e) { console.error(l.style, room.kind, (e as Error).message); return false; } if (s.items.length < 3) return false;
  const shell = new Shell(room); shell.look('day'); shell.set(s); const f = new Furniture(room); f.set(s); for (let i = 0; i < 3; i++) { shell.update(0.5); f.update(0.5, i); } scene.clear(); scene.add(shell.root, f.root);
  const k = 24 * Math.PI / 360; const pitch = 0.33; const a = PW / PH; const w = room.w - 0.15; const tall = Math.max(w / a, room.open ? 3.6 : room.h * 0.97 + 0.4); const d = tall / 2 / Math.tan(k) + room.d * 0.5; wide.aspect = a; const y = room.open ? 0.9 : room.h * 0.43; wide.position.set(0, y + Math.sin(pitch) * d, Math.cos(pitch) * d); wide.lookAt(0, y, 0); wide.updateProjectionMatrix();
  r.setSize(PW * 2, PH * 2, false); r.setClearColor(room.open ? '#cfe6f5' : '#f3e9e4', 1); r.render(scene, wide); r.setClearColor(0, 0); f.dispose(); shell.dispose(); scene.clear(); return true;
}
Object.assign(window, {
  /** All looks for one kind of room on one sheet, as good as fits in `max` bytes (0: a full picture). */
  looks(kind: string, max: number, only?: string[]): { url: string; cols: number; rows: number; at: Record<string, number> } | null {
    const room = roomFor(kind); const at: Record<string, number> = {}; const pics: HTMLCanvasElement[] = [];
    for (const l of (kind === 'open' ? OUTDOOR_LOOKS : LOOKS)) { if (only && !only.includes(l.style)) continue; if (!roomShot(l, room)) continue; const p = document.createElement('canvas'); p.width = PW; p.height = PH; const x = p.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, PW, PH); at[l.style] = pics.push(p) - 1; }
    if (!pics.length) return null; const cols = Math.min(5, pics.length); const rows = Math.ceil(pics.length / cols); const out = document.createElement('canvas'); out.width = cols * PW; out.height = rows * PH; const x = out.getContext('2d')!; pics.forEach((p, i) => x.drawImage(p, i % cols * PW, Math.floor(i / cols) * PH)); let url = out.toDataURL(max ? 'image/webp' : 'image/png', 0.78); for (const q of [0.68, 0.58, 0.48, 0.38, 0.28]) { if (!max || url.length * 0.75 < max) break; url = out.toDataURL('image/webp', q); } return { url, cols, rows, at };
  },
  jobs, FINISHES, ready: false,
  async patterns(kind: 'wall' | 'floor', N: number, C: number): Promise<string> {
    const l = SURFACES[kind].flatMap((d) => d.cols.map((c) => [d, c] as const)); const out = document.createElement('canvas'); out.width = N * C; out.height = N * Math.ceil(l.length / C); const x = out.getContext('2d')!;
    for (const [i, [d, c]] of l.entries()) { const m = new Image(); m.src = patternPicture(d.pat!, c[0]!, c[1]!); await m.decode(); const X = i % C * N; const Y = Math.floor(i / C) * N; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) x.drawImage(m, X + a * N / 2, Y + b * N / 2, N / 2, N / 2); x.strokeStyle = '#000'; x.strokeRect(X, Y, N, N); }
    return out.toDataURL();
  },
  atlas(list: Job[], N: number, C: number, label: boolean, type: string, q?: number, rows = Math.ceil(list.length / C)): string {
    const out = document.createElement('canvas'); out.width = N * C; out.height = N * rows; const x = out.getContext('2d')!; if (label) { x.fillStyle = '#fff3f8'; x.fillRect(0, 0, out.width, out.height); } x.imageSmoothingQuality = 'high'; x.font = '12px sans-serif';
    list.forEach((j, i) => { const X = i % C * N; const Y = Math.floor(i / C) * N; try { shot(j, N); x.drawImage(c, X, Y, N, N); } catch (e) { console.error(j.key, (e as Error).message); } if (label) { x.fillStyle = '#54306b'; x.fillText(`${j.key} ${j.col ?? ''}`, X + 4, Y + N - 4); } });
    return out.toDataURL(type, q);
  },
});
// Posters show their picture, so wait for it.
void fetchPosters().then(() => { (window as unknown as { ready: boolean }).ready = true; });
