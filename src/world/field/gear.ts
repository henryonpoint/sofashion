import * as THREE from 'three';
import type { Part } from '../../game/types';
import type { Person } from '../person';
import type { Play } from '../play';
import { B, C, D, F, O, S, T } from '../rides/kit';

export const BERRY = '#8e2f4f'; export const CREAM = '#f7ecd8'; export const GOLD = '#e8b04a'; export const SEA = '#2f8f8a'; export const SEA2 = '#7fd6c2'; export const FUR = '#e8924a'; const FUR2 = '#c9702e'; const BROWN = '#9a6d50'; const BROWN2 = '#7a5540';

// ---------- costumes: her own face looks out of them ----------
/** Dean the campus cat as a soft hood with ears. Same colors as the cat himself. */
export const deanHood = (): Part[] => [
  D(0.262, 0.262, 0.262, 0, 0.012, -0.03, FUR, 26, { d: [0.262, 0.262, 0.262, 116], e: [-78, 0, 0] }), O(0.226, 0.036, 0, 0.004, 0.075, '#fff3e0', 24, { e: [12, 0, 0] }),
  { s: 'cone', d: [0.1, 0.19], p: [0.165, 0.185, -0.02], e: [0, 0, -24], c: FUR, n: 10, mir: 'x' }, { s: 'cone', d: [0.058, 0.13], p: [0.163, 0.193, 0.03], e: [6, 0, -24], c: '#ffc9b8', n: 8, mir: 'x' },
  ...[-0.075, 0, 0.075].map((x) => B(0.03, 0.12, 0.03, x, 0.226 - Math.abs(x) * 0.25, 0.02, FUR2, { e: [-62, 0, 0], r: 0.012 })),
  S(0.032, 0.042, 0.016, 0.09, 0.188, 0.142, '#4b3a2a', 9, { mir: 'x', e: [-38, 14, 0] }), S(0.026, 0.02, 0.018, 0, 0.176, 0.178, '#e8807f', 8, { e: [-30, 0, 0] }), ...[0, 1].map((i) => T(0.006, [[0.05, 0.176 - i * 0.022, 0.176], [0.13, 0.172 - i * 0.034, 0.16], [0.19, 0.17 - i * 0.05, 0.13]], '#fff3e0', 2, { mir: 'x' })),
];
/** The friendly otter from Pebble Bay. */
export const otterHood = (): Part[] => [
  D(0.262, 0.262, 0.262, 0, 0.012, -0.03, BROWN, 26, { d: [0.262, 0.262, 0.262, 116], e: [-78, 0, 0] }), O(0.226, 0.036, 0, 0.004, 0.075, '#f3dfc6', 24, { e: [12, 0, 0] }), S(0.058, 0.058, 0.035, 0.205, 0.13, -0.02, BROWN2, 10, { mir: 'x' }), S(0.034, 0.034, 0.02, 0.21, 0.152, 0.008, '#d9b496', 8, { mir: 'x' }),
  S(0.105, 0.06, 0.05, 0, 0.185, 0.118, '#f3dfc6', 12, { e: [-34, 0, 0] }), S(0.036, 0.024, 0.02, 0, 0.226, 0.165, '#4b3440', 8, { e: [-30, 0, 0] }), S(0.024, 0.03, 0.016, 0.082, 0.232, 0.108, '#3b2350', 8, { mir: 'x', e: [-46, 10, 0] }),
];
/** How her hair lies under the hood. */
const UNDER = { c: [0, 0.01, -0.025], r: [0.222, 0.226, 0.22], n: [0, 0.6, -0.8, 0.09] };
const deanTail = (): Part[] => [T(0.045, [[0, 0, 0], [0.02, -0.05, -0.2], [0.05, 0.12, -0.36], [0.07, 0.34, -0.34], [0.03, 0.46, -0.24]], FUR, 5), S(0.058, 0.07, 0.058, 0.03, 0.4, -0.24, '#fff3e0', 10), ...[[0.045, 0.06, -0.325], [0.068, 0.24, -0.36]].map(([x, y, z]) => O(0.047, 0.014, x!, y!, z!, FUR2, 12, { e: [72, 0, 0] }))];
const otterTail = (): Part[] => [T(0.07, [[0, 0.02, 0], [0, -0.1, -0.16], [0, -0.3, -0.26], [0, -0.46, -0.4]], BROWN, 4), S(0.07, 0.06, 0.07, 0, -0.5, -0.41, BROWN, 9)];
const collar = (c: string): Part[] => [O(0.105, 0.021, 0, 0, 0, c, 20, { e: [90, 0, 0] }), S(0.028, 0.03, 0.02, 0, -0.045, 0.115, GOLD, 9)];
const mitt = (c: string, pad: string): Part[] => [S(0.072, 0.074, 0.066, 0, -0.074, 0, c, 12), ...[-0.032, 0, 0.032].map((x) => S(0.018, 0.018, 0.012, x, 0.022 - Math.abs(x) * 0.3, 0.055, pad, 6)), S(0.028, 0.024, 0.012, 0, -0.026, 0.06, pad, 7)];

// ---------- things in the hands ----------
/** A ball of ribbons. */
export const pom = (a = BERRY, b = GOLD): Part[] => [S(0.075, 0.075, 0.075, 0, -0.075, 0, a, 8), ...Array.from({ length: 22 }, (_, i): Part => { const y = 1 - 2 * (i + 0.5) / 22; const r = Math.sqrt(1 - y * y); const p = i * 2.399; const n = [Math.cos(p) * r, y, Math.sin(p) * r]; return T(0.014, [[0, 0, 0], [n[0]! * 0.13, n[1]! * 0.13 - 0.01, n[2]! * 0.13]], i % 3 ? a : b, 0); })];
export const foam = (c = BERRY): Part[] => [B(0.27, 0.27, 0.09, 0, 0.0, 0, c, { r: 0.045 }), B(0.085, 0.3, 0.085, -0.045, 0.2, 0, c, { r: 0.04 }), B(0.17, 0.09, 0.085, 0.05, 0.24, 0, c, { r: 0.04 }), B(0.075, 0.17, 0.08, 0.15, 0.04, 0, c, { r: 0.035, e: [0, 0, -28] }), S(0.052, 0.046, 0.012, 0, 0.07, 0.046, GOLD, 10), ...[-0.062, 0, 0.062].map((x) => S(0.022, 0.024, 0.01, x, 0.155 - Math.abs(x) * 0.25, 0.046, GOLD, 8))];
export const drum = (): Part[] => [C(0.17, 0.2, 0, -0.1, 0, BERRY, 20), C(0.178, 0.025, 0, -0.105, 0, GOLD, 20), C(0.178, 0.025, 0, 0.085, 0, GOLD, 20), C(0.166, 0.01, 0, 0.105, 0, '#fffaf0', 20), ...Array.from({ length: 8 }, (_, i): Part => { const a = i * Math.PI / 4; const b = a + Math.PI / 8; return T(0.006, [[Math.sin(a) * 0.174, 0.085, Math.cos(a) * 0.174], [Math.sin(b) * 0.174, -0.085, Math.cos(b) * 0.174]], CREAM, 0); })];
export const stick = (): Part[] => [T(0.0075, [[0, -0.02, -0.03], [0, 0.0, 0.2]], '#e9c79a', 0), S(0.017, 0.017, 0.017, 0, -0.018, 0.2, '#e9c79a', 7)];
export const horn = (): Part[] => [T(0.014, [[0, 0.03, -0.04], [0, 0.03, 0.26]], '#f3c04f', 1), { s: 'cone', d: [0.075, 0.14], p: [0, 0.03, 0.4], e: [-90, 0, 0], c: '#ffe08a', n: 16 }, O(0.074, 0.01, 0, 0.03, 0.398, '#fff0b8', 16), T(0.011, [[0, 0.02, 0.02], [0, -0.055, 0.05], [0, -0.055, 0.2], [0, 0.02, 0.24]], '#e8a93a', 5), ...[0, 1, 2].map((i) => C(0.011, 0.085, 0, 0.0, 0.09 + i * 0.032, '#fff0b8', 7)), S(0.018, 0.018, 0.014, 0, 0.012, -0.05, '#fff0b8', 8)];
export const cymbal = (): Part[] => [C(0.145, 0.008, 0, 0, 0, '#ffd95e', 24), D(0.05, 0.035, 0.05, 0, 0.006, 0, '#e8a93a', 12), O(0.143, 0.006, 0, 0.004, 0, '#e8a93a', 24, { e: [90, 0, 0] })];
export const shako = (): Part[] => [C(0.172, 0.16, 0, 0.135, -0.02, BERRY, 22, { d: [0.172, 0.16, 0.185] }), C(0.176, 0.026, 0, 0.13, -0.02, CREAM, 22), C(0.189, 0.022, 0, 0.285, -0.02, GOLD, 22), B(0.24, 0.014, 0.1, 0, 0.125, 0.15, '#2b2433', { r: 0.006, e: [14, 0, 0] }), F('star', 0.09, 0.09, 0.012, 0, 0.215, 0.158, GOLD, 1), S(0.04, 0.1, 0.04, 0, 0.27, 0.12, '#fffaf0', 9)];
const HAT_UNDER = { c: [0, 0.02, -0.02], r: [0.2, 0.2, 0.2], n: [0, 1, 0, 0.13] };

const P = [new THREE.Vector3(), new THREE.Vector3()]; const M = new THREE.Matrix4();
/** Things somebody has on besides their clothes. They follow every frame, and are thrown away with `off`. */
export class Rig {
  private all: THREE.Object3D[] = []; private hands: (THREE.Object3D | null)[] = [null, null]; private belt: THREE.Object3D[] = []; private neck: THREE.Object3D | null = null; private hood = false; /** Too small to be seen from far away: sticks and mittens. */ private little: THREE.Object3D[] = [];
  constructor(readonly g: Play, readonly q: Person) {}
  private own(p: Part[]): THREE.Group { const o = this.g.make(p); this.all.push(o); return o; }
  /** The left and the right fist. */
  fists(l: Part[] | null, r: Part[] | null = l): this { this.hands = [l && this.own(l), r && this.own(r)]; return this; }
  /** The things in the fists are little ones. */
  tiny(): this { this.little = this.hands.filter((o) => !!o); return this; }
  hat(p: Part[], under: object = HAT_UNDER): this { const o = this.g.make(p, null); this.all.push(o); o.userData.under = under; this.q.doll.helmet(o); this.hood = true; return this; }
  front(p: Part[]): this { const o = this.own(p); o.matrixAutoUpdate = false; o.userData.at = [0, 0.69, 0.285]; this.belt.push(o); return this; }
  tail(p: Part[]): this { const o = this.own(p); o.matrixAutoUpdate = false; o.userData.at = [0, 0.6, -0.11]; this.belt.push(o); return this; }
  ring(p: Part[]): this { this.neck = this.own(p); this.neck.matrixAutoUpdate = false; return this; }
  /** `turn` how the thing in each fist is turned, for cymbals and sticks. */
  step(turn?: (i: number, o: THREE.Object3D) => void, far = false): void {
    const { doll } = this.q; const on = doll.group.visible; for (const o of this.all) if (o.parent === this.g.root) o.visible = on; if (!on) return; if (far) for (const o of [...this.little, this.neck]) if (o) o.visible = false; doll.group.updateWorldMatrix(true, false); if (this.hands[0] || this.hands[1]) { doll.wrists(P[0]!, P[1]!); this.hands.forEach((o, i) => { if (!o) return; o.position.copy(P[i]!); o.rotation.set(0, doll.group.rotation.y, 0); turn?.(i, o); }); }
    for (const o of this.belt) { const [x, y, z] = o.userData.at as number[]; doll.limb(0, M); o.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(x!, y!, z!)); o.matrixWorldNeedsUpdate = true; } if (this.neck) { doll.limb(2, M); this.neck.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(0, 1.075, -0.004)); this.neck.matrixWorldNeedsUpdate = true; }
  }
  hold(i: 0 | 1): THREE.Object3D | null { return this.hands[i]!; }
  off(): void { if (this.hood) this.q.doll.helmet(null); this.hood = false; for (const o of this.all) this.g.drop(o); this.all = []; this.hands = [null, null]; this.belt = []; this.neck = null; }
}
export const asDean = (g: Play, q: Person): Rig => new Rig(g, q).hat(deanHood(), UNDER).tail(deanTail()).ring(collar('#f08fb0')).fists(mitt(FUR, '#ffc9b8'));
export const asOtter = (g: Play, q: Person): Rig => new Rig(g, q).hat(otterHood(), UNDER).tail(otterTail()).ring(collar(SEA)).fists(mitt(BROWN, '#f3dfc6')).tiny();
export const cheers = (g: Play, q: Person): Rig => new Rig(g, q).fists(pom());
/** 0 drum, 1 trumpet, 2 cymbals. The trumpet is in the right hand and goes to her mouth. */
export const player = (g: Play, q: Person, what: number, hat = true): Rig => { const r = new Rig(g, q); if (hat) r.hat(shako()); if (what === 0) r.front(drum()).fists(stick()).tiny(); else if (what === 2) r.fists(cymbal()); else r.fists(null, horn()); return r; };
