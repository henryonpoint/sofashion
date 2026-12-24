import * as THREE from 'three';

type Draw = (x: CanvasRenderingContext2D, a: string, b: string) => void;
const N = 256;
const fill = (x: CanvasRenderingContext2D, c: string): void => { x.fillStyle = c; x.fillRect(0, 0, N, N); };
/** Repeating patterns for walls, floors and pavements: 256 × 256, first colour behind, second on top. `size` is metres per repeat. */
export const PATTERNS: Record<string, { size: number; draw: Draw }> = {
  plain: { size: 4, draw: (x, a) => fill(x, a) },
  stripe: { size: 0.6, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.fillRect(0, 0, N / 2, N); } },
  check: { size: 1, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; x.fillRect(0, 0, N / 2, N / 2); x.fillRect(N / 2, N / 2, N / 2, N / 2); } },
  tile: { size: 1, draw: (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 5; for (const k of [0, N / 2, N]) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, N); x.moveTo(0, k); x.lineTo(N, k); x.stroke(); } } },
  brick: { size: 0.9, draw: (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 5; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 64); x.lineTo(N, j * 64); const o = j % 2 ? 64 : 0; for (const k of [o, o + 128]) { x.moveTo(k, j * 64); x.lineTo(k, j * 64 + 64); } x.stroke(); } } },
  planks: { size: 1.4, draw: (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 3; for (let j = 0; j <= 6; j++) { const y = j * N / 6; x.globalAlpha = 0.9; x.beginPath(); x.moveTo(0, y); x.lineTo(N, y); const k = (j * 97) % N; x.moveTo(k, y); x.lineTo(k, y + N / 6); x.stroke(); x.globalAlpha = 0.14; x.fillStyle = b; if (j % 2) x.fillRect(0, y, N, N / 6); } x.globalAlpha = 1; } },
  dots: { size: 0.8, draw: (x, a, b) => { fill(x, a); x.fillStyle = b; for (const [u, v] of [[64, 64], [192, 192]] as const) { x.beginPath(); x.arc(u, v, 22, 0, 7); x.fill(); } } },
  /** Pale stone laid in diamonds with a small darker square at every crossing. */
  avenue: { size: 1.5, draw: (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 4; x.beginPath(); for (const [u, v, q, r] of [[0, 0, N, N], [0, N, N, 0]] as const) { x.moveTo(u, v); x.lineTo(q, r); } x.stroke(); x.fillStyle = b; for (const [u, v] of [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N / 2]] as const) { x.beginPath(); x.moveTo(u, v - 26); x.lineTo(u + 26, v); x.lineTo(u, v + 26); x.lineTo(u - 26, v); x.fill(); } } },
};
const cache = new Map<string, THREE.CanvasTexture>();
export function patternTexture(name: string, a: string, b: string): { map: THREE.Texture; size: number } {
  const p = PATTERNS[name] ?? PATTERNS.plain!; const key = `${name}|${a}|${b}`; let map = cache.get(key);
  if (!map) {
    const c = document.createElement('canvas'); c.width = c.height = N; p.draw(c.getContext('2d')!, a, b);
    map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4; map.colorSpace = THREE.NoColorSpace;
    cache.set(key, map);
    if (cache.size > 40) { const k = cache.keys().next().value!; cache.get(k)!.dispose(); cache.delete(k); }
  }
  return { map, size: p.size };
}
