import * as THREE from 'three';
import { measureWith, takesRest, type Map5 } from '../../game/rest';
import { buildProp, ITEMS } from '../build';

/** Finds the tops of the cushions of furniture she designed, so pillows and throws lie well on it. The same measuring as tools/rests.cjs does for all other furniture. */
const G = 0.05;
export function measure(id: string): Map5 | null {
  const d = ITEMS[id]; if (!d || !takesRest(d)) return null; const o = buildProp({ use: id, col: 0 }); o.updateMatrixWorld(true); const nx = Math.round(d.size[0] / G); const nz = Math.round(d.size[2] / G); const hits = Array.from({ length: nx * nz }, (): number[] => []); const seat = d.seats![0]!.p[1];
  o.traverse((q) => {
    const g = (q as THREE.Mesh).geometry; const P = g?.attributes.position; if (!P) return; const [A, B, C] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < P.count; i += 3) {
      A.fromBufferAttribute(P, i).applyMatrix4(q.matrixWorld); B.fromBufferAttribute(P, i + 1).applyMatrix4(q.matrixWorld); C.fromBufferAttribute(P, i + 2).applyMatrix4(q.matrixWorld); const D = (B.x - A.x) * (C.z - A.z) - (C.x - A.x) * (B.z - A.z); if (Math.abs(D) < 1e-9) continue;
      const at = (v: number, n: number): number => Math.round((v + n * G / 2) / G - 0.5); const i0 = Math.max(0, at(Math.min(A.x, B.x, C.x), nx)); const i1 = Math.min(nx - 1, at(Math.max(A.x, B.x, C.x), nx)); const j0 = Math.max(0, at(Math.min(A.z, B.z, C.z), nz)); const j1 = Math.min(nz - 1, at(Math.max(A.z, B.z, C.z), nz));
      for (let a = i0; a <= i1; a++) for (let c = j0; c <= j1; c++) { const x = (a + 0.5) * G - nx * G / 2; const z = (c + 0.5) * G - nz * G / 2; const s = ((x - A.x) * (C.z - A.z) - (C.x - A.x) * (z - A.z)) / D; const t = ((B.x - A.x) * (z - A.z) - (x - A.x) * (B.z - A.z)) / D; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue; hits[c * nx + a]!.push(A.y + s * (B.y - A.y) + t * (C.y - A.y)); }
    }
    g.dispose();
  });
  const top = hits.map((h) => { if (h.some((y) => y >= seat + 0.24 && y < seat + 0.62)) return 9; const t = Math.max(-9, ...h.filter((y) => y < seat + 0.24)); return t > seat - 0.12 ? t : -9; }); const ok = top.filter((t) => t > -9 && t < 9); if (!ok.length) return null; const y = Math.floor(Math.min(...ok) * 100) / 100;
  return { n: nx, y, t: top.map((t) => (t === -9 ? '.' : t === 9 ? '#' : Math.min(35, Math.round((t - y) * 100)).toString(36))).join('') };
}
measureWith(measure);
