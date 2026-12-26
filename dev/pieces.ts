import '../src/game/pieces-build';
// Contact sheets of furniture from pieces.ts, for tools/piece-sheet.cjs. Not part of the game.
import * as THREE from 'three';
import { colorsOf, fitDraft, KIND, PIECE_KINDS, toItem, type PieceDraft, type PieceKind } from '../src/game/pieces';
import { STARTERS, surprisePiece } from '../src/game/pieces-ideas';
import { setLight, world } from '../src/view/material';
import { buildParts } from '../src/view/shapes';
import { buildProp, ITEMS } from '../src/view/build';
import { COLSETS } from '../src/view/shapes';

const c = document.createElement('canvas'); const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; setLight('day', true); world.uHero.value.w = 0;
const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); const scene = new THREE.Scene();
const seeded = (s: number) => (): number => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
function any(kind: PieceKind, seed: number): PieceDraft { const R = seeded(seed * 7919 + 13); for (let i = 0; i < 5; i++) R(); const d = surprisePiece(kind, R); const of = KIND[kind]; for (const g of of.groups) if (R() < 0.8) d.o[g.id] = g.list[Math.floor(R() * g.list.length)]![0]; return fitDraft({ ...d, w: of.w[0] + R() * (of.w[1] - of.w[0]), h: of.h[0] + R() * (of.h[1] - of.h[0]), d: of.d[0] + R() * (of.d[1] - of.d[0]) })!; }
function shot(p: PieceDraft, N: number, turn: number): number {
  ITEMS['pc-test-1'] = toItem({ ...p, id: 'pc-test-1', name: 'x' }); COLSETS['pc-test-1'] = [colorsOf(p)]; const o = buildProp({ use: 'pc-test-1', col: 0 }); scene.clear(); scene.add(o); const def = ITEMS['pc-test-1']!; const box = new THREE.Box3().setFromObject(o); const mid = box.getCenter(new THREE.Vector3()); const s = box.getSize(new THREE.Vector3());
  const dir = (def.place === 'wall' ? new THREE.Vector3(0.28, 0.1, 1) : def.place === 'rug' ? new THREE.Vector3(0.1, 1.3, 1) : new THREE.Vector3(0.6 * turn, 0.42, 1)).normalize(); const half = Math.max(s.y * 0.95 + s.z * 0.3, s.x * 0.86 + s.z * 0.45) / 2 * 1.06; const d = half / Math.tan(10 * Math.PI / 180) + s.length() * 0.2; cam.position.copy(mid).addScaledVector(dir, d); cam.lookAt(mid); r.setSize(N, N, false); r.setClearColor('#efe9e2', 1); r.render(scene, cam); let n = 0; o.traverse((m) => { const g = (m as THREE.Mesh).geometry; if (g) { n += g.attributes.position!.count / 3; g.dispose(); } }); return n;
}
Object.assign(window, {
  /** `what`: a kind, or "start". */
  sheet(what: string, from: number, count: number, cols: number, N: number, opt?: { g?: string; o?: Record<string, string>; turn?: number }): { url: string; tris: number[] } {
    const list: { p: PieceDraft; t: string }[] = []; if (what === 'start') STARTERS.forEach((s) => list.push({ p: s, t: s.name })); else if (what === 'nice') for (let i = 0; i < count; i++) { const k = PIECE_KINDS[(from + i) % 12]!; list.push({ p: surprisePiece(k, seeded((from + i) * 977 + 5)), t: k }); } else if (opt?.g) { for (const g of KIND[what as PieceKind].groups) if (opt.g === '*' || g.id === opt.g) for (const [id] of g.list) { const b = surprisePiece(what as PieceKind, seeded(from + 3)); list.push({ p: fitDraft({ ...b, o: { ...b.o, ...opt.o, [g.id]: id } })!, t: `${g.id} ${id}` }); } } else for (let i = 0; i < count; i++) { const p = any(what as PieceKind, from + i); list.push({ p: opt?.o ? fitDraft({ ...p, o: { ...p.o, ...opt.o } })! : p, t: Object.values(p.o).join(' ') }); }
    const out = document.createElement('canvas'); out.width = cols * N; out.height = Math.ceil(list.length / cols) * N; const x = out.getContext('2d')!; x.font = '11px sans-serif'; const tris = list.map((q, i) => { const n = shot(q.p, N, opt?.turn ?? 1); const X = i % cols * N; const Y = Math.floor(i / cols) * N; x.drawImage(c, X, Y); x.fillStyle = '#000'; x.fillText(`${i + from} ${q.t}`.slice(0, 60), X + 3, Y + 11); x.fillText(String(n), X + 3, Y + N - 5); return n; }); return { url: out.toDataURL('image/png'), tris };
  },
  /** Counts and sizes over many random ones. */
  audit(kind: PieceKind, n: number): unknown { let most = 0; let sum = 0; const bad: string[] = []; for (let i = 0; i < n; i++) { const p = any(kind, i + 1000); const it = toItem({ ...p, id: 'x', name: 'x' }); const box = new THREE.Box3(); let t = 0; for (const [g, geo] of buildParts(it.parts, colorsOf(p))) { if (g !== 'halo') t += geo.attributes.position!.count / 3; const a = geo.attributes.position!.array; for (let j = 0; j < a.length; j++) if (!Number.isFinite(a[j]!)) { bad.push(`nan ${i} ${g}`); break; } geo.computeBoundingBox(); box.union(geo.boundingBox!); geo.dispose(); } most = Math.max(most, t); sum += t; const s = box.getSize(new THREE.Vector3()); const off = [s.x - it.size[0], s.y - it.size[1], s.z - it.size[2]].map((v) => Math.round(v * 100)); if (t > 1800) bad.push(`${i + 1000} tris ${t} ${JSON.stringify(p.o)}`); if (off.some((v) => Math.abs(v) > 7)) bad.push(`${i + 1000} size ${off} ${JSON.stringify(p.o)}`); if (it.place !== 'wall' && it.place !== 'hang' && Math.abs(box.min.y) > 0.014) bad.push(`${i + 1000} floor ${box.min.y.toFixed(3)} ${JSON.stringify(p.o)}`); } return { kind, most, mean: Math.round(sum / n), bad: bad.length, first: bad.slice(0, 14) }; }, ready: true,
});
