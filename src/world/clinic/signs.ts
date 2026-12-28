import * as THREE from 'three';
import { palettes } from '../../game/look';
import type { Part } from '../../game/types';
import { FaceFilm, PersonBody } from './body';
import type { Visit } from './visit';

const { x: X, y: Y } = FaceFilm;
/** A soft round spot of color on a face. Rest-head measures. */
export function blob(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a = 1): void { const [px, py, pr] = [X(x), Y(y), r / 0.4 * FaceFilm.SIZE]; const g = c.createRadialGradient(px, py, 0, px, py, pr); g.addColorStop(0, col); g.addColorStop(0.55, `${col}cc`); g.addColorStop(1, `${col}00`); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill(); c.globalAlpha = 1; }
const splash = (c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void => { const S = FaceFilm.SIZE / 0.4; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283; const q = r * S * (0.78 + 0.26 * Math.sin(i * 2.7 + x * 60)); c.lineTo(X(x) + Math.cos(a) * q, Y(y) + Math.sin(a) * q); } c.fill(); for (let i = 0; i < 4; i++) { const a = i * 1.7 + x * 40; c.beginPath(); c.arc(X(x) + Math.cos(a) * r * S * 1.35, Y(y) + Math.sin(a) * r * S * 1.35, r * S * (0.10 + 0.05 * i), 0, 7); c.fill(); } };
export const VASE: Part[] = [{ s: 'lathe', d: [22], pts: [[0.032, 0], [0.036, 0.012], [0.030, 0.035], [0.056, 0.075], [0.066, 0.115], [0.052, 0.155], [0.0, 0.165]], p: [0, 0, 0], c: '#7fa9d2' }, { s: 'torus', d: [0.066, 0.006], p: [0, 0.112, 0], e: [90, 0, 0], c: '#ffffff', n: 22 }, { s: 'torus', d: [0.052, 0.004], p: [0, 0.075, 0], e: [90, 0, 0], c: '#f7d9a0', n: 20 }, { s: 'torus', d: [0.034, 0.007], p: [0, 0.006, 0], e: [90, 0, 0], c: '#9cc0e2', n: 18 }];
export const SPLINTER: Part[] = [{ s: 'cone', d: [0.0052, 0.052], p: [0, 0, 0], e: [68, 0, 0], c: '#a9683a', n: 6 }];
export const KEY: Part[] = [{ s: 'torus', d: [0.020, 0.006], p: [0, 0.052, 0], c: '#e6b14c', n: 16, f: 'metal' }, { s: 'cyl', d: [0.0045, 0.058], p: [0, -0.024, 0], c: '#e6b14c', n: 8 }, { s: 'box', d: [0.016, 0.006, 0.006], p: [0.010, -0.018, 0], c: '#e6b14c', r: 0 }, { s: 'box', d: [0.012, 0.006, 0.006], p: [0.008, -0.004, 0], c: '#e6b14c', r: 0 }, { s: 'flat', shape: 'heart', d: [0.022, 0.022, 0.008], p: [0, 0.078, 0], c: '#f0907f', n: 4 }];
export const BRACELET: Part[] = [{ s: 'torus', d: [0.034, 0.0075], p: [0, 0, 0], e: [90, 0, 0], c: '#e6b14c', n: 24, f: 'metal' }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Part => ({ s: 'ball', d: [0.0075, 0.0075, 0.0075], p: [Math.cos(i * 0.785) * 0.036, -0.0075, Math.sin(i * 0.785) * 0.036], c: ['#f0a9a0', '#8fd3c4', '#ffffff'][i % 3]!, n: 8 }))];
export const GUM: Part[] = [{ s: 'ball', d: [0.030, 0.022, 0.018], p: [0, -0.02, 0], c: '#ff8fc0', n: 14 }, { s: 'ball', d: [0.018, 0.015, 0.014], p: [0.024, -0.026, 0.004], c: '#ff9fca', n: 12 }, { s: 'ball', d: [0.014, 0.013, 0.012], p: [-0.022, -0.006, 0.004], c: '#ff9fca', n: 10 }];

/** Puts on the patient what can be seen of the trouble. */
export function sign(kind: string, v: Visit): void {
  const b = v.body; if (!(b instanceof PersonBody)) return; const film = (): FaceFilm => (v.film ??= new FaceFilm(b.q)); const thing = (id: string, parts: Part[], at: string): THREE.Group => { const o = v.make(parts, v.at(at).o); v.things.set(id, o); return o; };
  if (kind === 'sun') { const c = film().cx; blob(c, 0, -0.058, 0.052, '#f0563f'); blob(c, 0.105, -0.065, 0.055, '#f0705c', 0.8); blob(c, -0.105, -0.065, 0.055, '#f0705c', 0.8); blob(c, 0, 0.085, 0.07, '#f0705c', 0.5); film().done(); }
  if (kind === 'blue') { const c = film().cx; c.fillStyle = '#6f9fe8'; c.globalAlpha = 0.62; c.beginPath(); c.ellipse(X(0), Y(-0.01), 150, 118, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.92; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X(s * 0.0775), Y(-0.022), 30, 27, 0, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; film().done(); }
  if (kind === 'paint') { const c = film().cx; splash(c, 0.118, -0.075, 0.030, '#5aa8f0'); splash(c, -0.105, -0.088, 0.026, '#ff7fae'); splash(c, -0.05, 0.072, 0.028, '#ffc93f'); splash(c, 0.075, 0.062, 0.022, '#6cc98a'); splash(c, 0.0, -0.057, 0.014, '#b48cf0'); film().done(); }
  if (kind === 'bump') thing('bump', [{ s: 'ball', d: [0.030, 0.028, 0.024], p: [0, -0.028, 0.002], c: '#f0a08f', n: 16 }, { s: 'ball', d: [0.016, 0.014, 0.010], p: [0, -0.012, 0.019], c: '#f5b5a6', n: 12 }], 'forehead');
  if (kind === 'swirl') { const o = v.make([0, 1, 2, 3, 4].map((i): Part => ({ s: 'flat', shape: 'star', d: [0.055, 0.055, 0.014], p: [Math.cos(i * 1.257) * 0.23, 0, Math.sin(i * 1.257) * 0.19], c: ['#ffd25e', '#f0a9a0', '#8fd3c4'][i % 3]!, n: 3 })), v.at('crown').o); v.things.set('swirl', o); }
  if (kind === 'gum') { v.at('crown'); thing('gum', GUM, 'crown').position.set(0, 0, 0.045); }
  if (kind === 'key') { const o = thing('key', KEY, 'pocket'); o.visible = false; }
  const late = (f: () => void): void => v.later(1.0, () => { v.body.fresh(); f(); });
  if (kind === 'splinter') late(() => { const dark = new THREE.Color(palettes.skin[v.who?.look.skin ?? 0] ?? '#ffffff').getHSL({ h: 0, s: 0, l: 0 }).l < 0.5; const o = v.make(SPLINTER.map((p) => ({ ...p, c: dark ? '#f0c98e' : p.c! })), v.at('palm').o); v.things.set('splinter', o); });
  if (kind === 'vase' || kind === 'bracelet') { const o = v.make(kind === 'vase' ? VASE : BRACELET, b.bone(8)); v.things.set(kind, o); const d = new THREE.Vector3(0.64279, -0.76604, 0); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); o.position.set(0.358, 0.747, 0).addScaledVector(d, kind === 'vase' ? 0.018 : 0.012); }
  if (kind === 'bites' || kind === 'fuzz') v.later(0.4, () => { v.body.fresh(); v.bits(kind); });
}
