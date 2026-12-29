import * as THREE from 'three';
import { CITIES } from '../../game/boss';
import { paint, toyMaterial } from '../../view/material';
import { buildProp } from '../../view/build';

/** The lands of the world as simple outlines, longitude and latitude in turn: friendly shapes, not a school map. */
const LAND: [string, number[]][] = [
  ['#7cc48c', [-168, 66, -156, 71, -128, 70, -110, 73, -95, 72, -82, 68, -78, 62, -64, 60, -56, 52, -66, 45, -75, 39, -81, 31, -81, 25, -90, 30, -97, 26, -97, 19, -88, 21, -88, 15, -83, 9, -78, 8, -86, 11, -95, 15, -106, 21, -113, 30, -118, 33, -124, 41, -124, 48, -134, 57, -150, 60, -164, 55]],
  ['#f4f7f2', [-52, 60, -42, 60, -22, 70, -18, 80, -40, 83, -62, 81, -68, 76, -54, 70]],
  ['#8fd08a', [-78, 8, -62, 11, -50, 0, -35, -6, -39, -16, -48, -26, -58, -35, -64, -42, -68, -54, -74, -50, -72, -32, -70, -18, -80, -6, -80, 1]],
  ['#f2cf7a', [-16, 28, -6, 36, 10, 37, 20, 32, 32, 31, 36, 22, 43, 12, 51, 12, 41, -2, 40, -15, 33, -27, 26, -34, 18, -34, 12, -18, 13, -5, 8, 4, -8, 4, -17, 14]],
  ['#7cc48c', [-9, 37, -9, 44, -1, 46, -4, 48, 4, 52, 9, 57, 6, 60, 14, 68, 26, 71, 42, 67, 60, 69, 75, 73, 105, 77, 140, 73, 170, 69, 179, 66, 163, 60, 156, 51, 143, 59, 135, 54, 141, 46, 128, 38, 121, 38, 122, 30, 110, 20, 107, 10, 104, 2, 100, 7, 98, 16, 90, 22, 80, 10, 73, 18, 66, 25, 57, 26, 57, 18, 44, 13, 35, 28, 36, 36, 27, 37, 23, 37, 19, 41, 13, 45, 17, 39, 11, 44, 3, 43, -2, 37]],
  ['#7cc48c', [-6, 50, 1, 51, 0, 53, -3, 58, -6, 57, -4, 54]], ['#dff0e4', [-24, 65, -14, 65, -15, 67, -23, 66]], ['#8fd08a', [131, 32, 140, 35, 142, 41, 145, 44, 141, 45, 139, 39, 133, 35]],
  ['#e9b778', [114, -22, 122, -18, 131, -12, 137, -15, 142, -11, 146, -19, 153, -27, 150, -37, 140, -38, 131, -32, 116, -35]], ['#8fd08a', [167, -46, 174, -41, 178, -38, 173, -35, 173, -41]], ['#8fd08a', [95, 5, 104, -4, 118, -8, 117, 5, 109, 1, 104, 0]], ['#8fd08a', [131, -1, 145, -5, 150, -10, 138, -8]], ['#8fd08a', [44, -16, 50, -15, 47, -25, 43, -22]], ['#f2cf7a', [-161, 22, -155, 20, -155, 18, -159, 20]],
  ['#f8fbfd', [-180, -78, -120, -74, -60, -72, -56, -64, -20, -72, 60, -67, 140, -67, 170, -74, 180, -78, 180, -90, -180, -90]],
];
export const RAD = 0.52;
/** A place on the ball: right in front when the ball is turned by minus its longitude. */
export const spotOn = (lat: number, lon: number, r = RAD): THREE.Vector3 => { const a = lat * Math.PI / 180; const o = lon * Math.PI / 180; return new THREE.Vector3(Math.sin(o) * Math.cos(a) * r, Math.sin(a) * r, Math.cos(o) * Math.cos(a) * r); };
/** The big painted globe. Turn `ball` about y and x; the pins of her branches go with it. */
export interface Globe { ball: THREE.Group; pin(i: number, col: string): THREE.Object3D; pins(l: readonly number[], col: string): void; free(): void }
export function globe(): Globe {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')!; const X = (l: number): number => (l + 180) / 360 * 1024; const Y = (l: number): number => (90 - l) / 180 * 512;
  x.fillStyle = '#6fbfe6'; x.fillRect(0, 0, 1024, 512); x.strokeStyle = '#ffffff38'; x.lineWidth = 1.5; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(i * 1024 / 12, 0); x.lineTo(i * 1024 / 12, 512); x.stroke(); if (i < 6) { x.beginPath(); x.moveTo(0, i * 512 / 6); x.lineTo(1024, i * 512 / 6); x.stroke(); } }
  const shape = (p: number[]): void => { const n = p.length / 2; const at = (i: number): [number, number] => [X(p[(i % n) * 2]!), Y(p[(i % n) * 2 + 1]!)]; x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = at(i); const [d, e] = at(i + 1); const mx = (a + d) / 2; const my = (b + e) / 2; if (!i) x.moveTo(mx, my); else x.quadraticCurveTo(a, b, mx, my); } x.closePath(); };
  x.lineJoin = 'round'; for (const [, p] of LAND) { shape(p); x.strokeStyle = '#a5dcf5'; x.lineWidth = 13; x.stroke(); } for (const [col, p] of LAND) { shape(p); x.fillStyle = col; x.fill(); x.strokeStyle = '#ffffff66'; x.lineWidth = 2; x.stroke(); }
  // Little mountains, waves and a sea monster, because it is her globe.
  x.strokeStyle = '#ffffffb0'; x.lineWidth = 2.4; x.lineCap = 'round'; for (const [l, b] of [[-40, 28], [-140, 5], [80, -30], [-20, -30], [170, 25], [-120, -35], [60, -10]] as const) { x.beginPath(); x.arc(X(l) - 6, Y(b), 6, Math.PI, 0); x.arc(X(l) + 6, Y(b), 6, Math.PI, 0); x.stroke(); }
  for (const [l, b] of [[-112, 45], [-106, 40], [-70, -25], [85, 32], [95, 33], [10, 46], [37, 0]] as const) { x.fillStyle = '#5f9a72'; x.beginPath(); x.moveTo(X(l) - 10, Y(b)); x.lineTo(X(l), Y(b) - 15); x.lineTo(X(l) + 10, Y(b)); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(X(l) - 3.5, Y(b) - 9.500); x.lineTo(X(l), Y(b) - 15); x.lineTo(X(l) + 3.5, Y(b) - 9.500); x.fill(); }
  x.strokeStyle = '#8a63d2'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i < 3; i++) x.arc(X(-28) + i * 17, Y(-8), 8, Math.PI, 0); x.stroke(); x.fillStyle = '#8a63d2'; x.beginPath(); x.arc(X(-28) + 46, Y(-8) - 8, 7, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(X(-28) + 48, Y(-8) - 10, 2.200, 0, 7); x.fill();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4; const mat = toyMaterial({ map, soft: true }); const g = new THREE.SphereGeometry(RAD, 48, 32); g.rotateY(-Math.PI / 2); const geo = paint(g, '#ffffff'); const ball = new THREE.Group(); ball.rotation.order = 'XYZ'; ball.add(new THREE.Mesh(geo, mat)); const all: THREE.Object3D[] = [];
  const pin = (i: number, col: string): THREE.Object3D => { const o = buildProp({ parts: [{ s: 'cyl', d: [0.006, 0.09], c: '#f0c766', n: 6 }, { s: 'ball', d: [0.026, 0.026, 0.026], p: [0, 0.08, 0], c: col, n: 10, f: 'gloss' }] }); const at = spotOn(...CITIES[i]!.at); o.position.copy(at); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), at.clone().normalize()); ball.add(o); all.push(o); return o; };
  return { ball, pin, pins: (l, col) => { while (all.length) toss(all.pop()!); for (const i of l) pin(i, col); }, free: () => { while (all.length) toss(all.pop()!); map.dispose(); mat.dispose(); geo.dispose(); ball.removeFromParent(); } };
}
const toss = (o: THREE.Object3D): void => { o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); o.removeFromParent(); };
