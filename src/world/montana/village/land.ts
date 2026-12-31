import * as THREE from 'three';
import { soft, type P3 } from '../nature';

/** The lie of the land around the village, and the way of the sleigh. Everything that stands or drives here asks `ground`. */
const { sin, abs } = Math;
/** The skating rink in winter, the lawn and the market in the other seasons: x0, z0, x1, z1. */
export const RINK: [number, number, number, number] = [-0.9, -12.9, 9.2, -4.5];
/** In front of the porch steps of the big house. */
export const HOME: P3 = [12, 2.4, -26];
/** Where the sleigh or the wagon waits. */
export const STOP: P3 = [23, 0, -0.2];
export const BRIDGE: [number, number] = [-18, -62];
export const ground = (x: number, z: number): number => {
  if (z > -14.4 && abs(x) < 37) return 0; const up = 2.4 * soft(-14.5, -21.8, z); const back = soft(-44, -88, z) * 3.2; const wild = soft(-42, -52, z) + soft(38, 52, abs(x)) * soft(8, -8, z) * 0.6; const bumps = (sin(x * 0.13 + 1) * 0.55 + sin(z * 0.16 + x * 0.05) * 0.5) * Math.min(1, wild);
  // A creek comes down from the back and runs away to the left.
  const creek = 1.5 * Math.exp(-(((x - creekX(z)) / 2.6) ** 2)) * soft(-46, -52, z); return up + back + bumps - creek;
};
export const creekX = (z: number): number => BRIDGE[0] + sin((z - BRIDGE[1]) * 0.09) * 5;
/** Out past the stable, round behind the big house, through the pines, over the covered bridge, across the meadow, and home down the main street. */
const PTS: [number, number][] = [[STOP[0], STOP[2]], [29.5, -0.6], [36.5, -4], [41, -14], [42, -30], [38, -46], [27, -55], [12, -58.5], [-2, -60], [BRIDGE[0], BRIDGE[1]], [-32, -61], [-46, -54], [-52, -41], [-50, -27], [-47, -13], [-41.5, -3.5], [-33, 0.7], [-20, 1.5], [-4, 1.5], [8, 1.4], [16, 0.7]];
export const ROUTE = new THREE.CatmullRomCurve3(PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
export const LONG = ROUTE.getLength();
const TRACK = ROUTE.getSpacedPoints(150);
/** How far from the middle of the track. */
export const offTrack = (x: number, z: number): number => { let d = 99; for (const p of TRACK) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };
/** The net the ground is made of, so that whatever lies on it never sinks in: middle, steps. */
export const NET = { x0: -96, z0: -136, dx: 3, dz: 2.5, nx: 64, nz: 58 } as const;
const HEIGHT = Array.from({ length: (NET.nx + 1) * (NET.nz + 1) }, (_, i) => ground(NET.x0 + (i % (NET.nx + 1)) * NET.dx, NET.z0 + Math.floor(i / (NET.nx + 1)) * NET.dz));
/** The height of the drawn ground. */
export const lay = (x: number, z: number): number => {
  if (z > -14.4 && abs(x) < 36) return 0; const [u, v] = [Math.min(NET.nx - 0.001, Math.max(0, (x - NET.x0) / NET.dx)), Math.min(NET.nz - 0.001, Math.max(0, (z - NET.z0) / NET.dz))]; const [i, j] = [Math.floor(u), Math.floor(v)]; const [f, g] = [u - i, v - j]; const h = (a: number, b: number): number => HEIGHT[b * (NET.nx + 1) + a]!;
  // Two triangles a square, cut the same way as `skin` cuts them.
  return f > g ? h(i, j) + (h(i + 1, j) - h(i, j)) * f + (h(i + 1, j + 1) - h(i + 1, j)) * g : h(i, j) + (h(i, j + 1) - h(i, j)) * g + (h(i + 1, j + 1) - h(i, j + 1)) * f;
};
