import * as THREE from 'three';
import type { Roads } from '../../game/roads';
import { paint, toyOut } from '../../view/material';
import type { Play } from '../play';

/** The roads themselves: a flat band for each, with a pale edge and dashes down the middle. */
export function layRoads(g: Play, roads: Roads, c: { road: string; edge: string; dash: string }): void {
  const band = (l: { x: number; z: number; a: number }[], w: number, y: number, col: string, shut: boolean): THREE.BufferGeometry => { const pos: number[] = []; const n = shut ? l.length : l.length - 1; for (let i = 0; i < n; i++) { const [p, q] = [l[i]!, l[(i + 1) % l.length]!]; const v = (o: typeof p, k: number): number[] => [o.x + Math.cos(o.a) * k, y, o.z - Math.sin(o.a) * k]; const [a, b, d, e] = [v(p, w), v(p, -w), v(q, w), v(q, -w)]; pos.push(...a, ...b, ...d, ...b, ...e, ...d); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return paint(geo, col); };
  roads.lines.forEach(({ def, pts, first }, k) => {
    const l = pts.map((_, i) => roads.nodes[first + i]!); const y = 0.01 + k * 0.004; g.add(new THREE.Mesh(band(l, def.w + 0.5, y, c.edge, !!def.loop), toyOut)).renderOrder = -4; g.add(new THREE.Mesh(band(l, def.w, y + 0.06, c.road, !!def.loop), toyOut)).renderOrder = -3;
    const dashes = l.filter((_, i) => i % 4 === 0 && i < l.length - 1).map((p) => band([p, { ...p, x: p.x + Math.sin(p.a) * 2, z: p.z + Math.cos(p.a) * 2 }], 0.07, 0.13, c.dash, false)); const pos = dashes.flatMap((d) => [...d.getAttribute('position').array]); for (const d of dashes) d.dispose(); if (!pos.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); g.add(new THREE.Mesh(paint(geo, c.dash), toyOut)).renderOrder = -2;
  });
}
