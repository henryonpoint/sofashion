import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part, Spot2 } from '../../../game/types';
import { store } from '../../../store';
import { world as light } from '../../../view/material';
import { blend, mold, Mold } from '../../drive/mesh';
import type { Face } from '../../drive/kit';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { Hud, S, snap, type Knob, type View } from '../../rides/kit';
import './hud.css';

/** What the harbor and the island share: the buttons, friends who join in, lights in the dark, and plants of a warm coast. */
export type P3 = [number, number, number]; export const PI = Math.PI;
export const soft = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rand = (i: number, j: number): number => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x: number, z: number, size: number): number => { const [u, v] = [x / size, z / size]; const [i, j] = [Math.floor(u), Math.floor(v)]; const [a, b] = [u - i, v - j]; const [p, q] = [a * a * (3 - 2 * a), b * b * (3 - 2 * b)]; return (rand(i, j) * (1 - p) + rand(i + 1, j) * p) * (1 - q) + (rand(i, j + 1) * (1 - p) + rand(i + 1, j + 1) * p) * q; };
/** How far outside a box (more than 0) or inside it (less than 0). */
export const off = (x: number, z: number, x0: number, z0: number, x1: number, z1: number): number => { const a = Math.max(x0 - x, x - x1); const b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };

class Bar extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('ah'); } }
export interface Act { view: () => View; knobs: Knob[]; leave?: string; pals?: readonly [x: number, z: number, face: number][]; step?: (dt: number, t: number) => void; end?: () => void }
/** One thing to do at a time: takes the picture and the buttons, puts friends beside her, and gives everything back. */
export class Desk {
  readonly hud: Hud; private a: Act | null = null; id = ''; private lent: { free(): void } | null = null; private flash: HTMLElement | null = null;
  constructor(readonly g: Play, readonly photos: (urls: string[]) => void) {
    const { w, p } = g; this.hud = new Bar(w.pins.root.parentElement ?? document.body); p.leave(() => { const a = this.a; this.a = null; a?.end?.(); this.lent?.free(); this.hud.gone(); this.flash?.remove(); w.wheel = null; });
    p.each((dt, t) => { if (!this.a) return; w.busy = true; this.a.step?.(dt, t); if (this.a) { this.look(this.a.view()); this.hud.tick(); } });
  }
  get on(): boolean { return !!this.a; }
  get tall(): boolean { const c = this.g.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  open(id: string, a: Act): boolean {
    if (this.a) return false; const { w } = this.g; this.a = a; this.id = id; w.busy = true; w.me.halt(); w.me.doll.give(null); this.look(a.view()); w.hidePins(true); if (a.pals) this.lent = pals(this.g, a.pals);
    this.hud.show(a.knobs, { pic: 'ah-off', label: a.leave ?? 'Done', tap: () => { sfx.pop(); this.close(); } }); return true;
  }
  close(): void { const a = this.a; if (!a) return; const { w } = this.g; this.a = null; this.id = ''; this.hud.hide(); w.wheel = null; w.busy = false; this.g.end(); a.end?.(); this.lent?.free(); this.lent = null; }
  look(v: View): void { const { w } = this.g; const f = w.focus ?? { at: new THREE.Vector3(), tall: 5 }; f.at.set(...v.at); Object.assign(f, { tall: v.tall, wide: v.wide, yaw: v.yaw ?? 0, pitch: v.pitch ?? 4, clear: v.clear, ease: v.ease ?? 4, far: 1500 }); w.focus = f; }
  /** Click: a picture of this moment, with a soft white blink of the paper, not of the world. */
  shoot(v: View, show = true): string { const { w } = this.g; const url = snap(w, v); if (w.focus) w.focus.far = 1500; sfx.camera(); if (show) this.g.later(0.7, () => this.photos([url])); return url; }
}
/** Friends who came along stand where they should, and follow her again afterwards. */
export function pals(g: Play, at: readonly (readonly [number, number, number])[]): { l: Person[]; free(): void } {
  const seat = { t: 1e6 }; const l = g.w.life.meeting.mates.filter((m) => !m.table).slice(0, at.length).map((m, i) => { m.table = seat; m.walks++; m.seat = null; const q = m.n.p; q.halt(); q.stand(); const was: Spot2 = [q.x, q.z]; q.put([at[i]![0], at[i]![1]], at[i]![2]); return { m, was }; });
  return { l: l.map((q) => q.m.n.p), free: () => { for (const { m, was } of l) if (m.table === seat) { m.table = null; m.own = 0.5; m.tried = false; m.n.p.put(was, 0); } } };
}
export const pay = (g: Play, n: number): boolean => { const s = store.get(); if (s.free || !n) return true; if (s.coins < n) { sfx.nope(); g.w.say(g.w.me, ['coin', '?'], 1.8); return false; } store.set({ coins: s.coins - n }); sfx.coin(); return true; };

/** Soft lights in the dark, all in one draw. */
export class Lights {
  private l: number[] = []; private o: THREE.Points | null = null;
  add(x: number, y: number, z: number, size = 1, col = '#ffc777'): void { const c = new THREE.Color(col); this.l.push(x, y, z, c.r, c.g, c.b, size); }
  done(g: Play, to?: THREE.Object3D): void {
    const n = this.l.length / 7; if (!n) return; const p = new Float32Array(n * 3); const c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p.set(this.l.slice(i * 7, i * 7 + 3), i * 3); c.set(this.l.slice(i * 7 + 3, i * 7 + 7), i * 4); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('c', new THREE.BufferAttribute(c, 4));
    const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: light.uNight, px: { value: 800 }, uTime: light.uTime }, vertexShader: 'attribute vec4 c; uniform float px,uNight,uTime; varying vec4 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec4 p=viewMatrix*w; float d=-p.z; v=vec4(c.rgb,smoothstep(.3,.9,uNight)*(1.-smoothstep(300.,520.,d))*(.9+.1*sin(uTime*.9+w.x*3.))*smoothstep(3.,8.,d)); gl_Position=projectionMatrix*p; gl_Position.z-=.0006*gl_Position.w; gl_PointSize=v.a<.01?0.:clamp(c.w*px*2./d,2.,px*.16); }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.4)*.5+smoothstep(.2,.05,d)*.4; gl_FragColor=vec4(v.rgb*a*v.a,1.); }' }));
    const o = g.add(new THREE.Points(q, m), to); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; this.o = o; this.l = [];
  }
  step(): void { if (this.o) this.o.visible = light.uNight.value > 0.3; }
}

// ---------- building ----------
/** A wall with a row of real arches in it, from u0 to u1: pillars, round tops, the wall above up to `top`, and the underside. */
export function arcade(m: Mold, f: Face, u0: number, u1: number, n: number, spring: number, top: number, col: string, o: { pillar?: number; deep?: number; key?: string; y?: number } = {}): void {
  const w = (u1 - u0) / n; const p = o.pillar ?? 0.36; const r = (w - p) / 2; const D = o.deep ?? 0.36; const y0 = o.y ?? 0; const dark = blend(col, '#8a7a9a', 0.25);
  for (let i = 0; i <= n; i++) { const u = u0 + i * w; const [a, b] = [Math.max(u0, u - p / 2), Math.min(u1, u + p / 2)]; m.quad(f(a, y0, 0), f(b, y0, 0), f(b, top, 0), f(a, top, 0), col); m.quad(f(b, y0, 0), f(b, y0, -D), f(b, spring, -D), f(b, spring, 0), dark); m.quad(f(a, y0, -D), f(a, y0, 0), f(a, spring, 0), f(a, spring, -D), dark); m.fine.quad(f(a - 0.05, spring - 0.12, 0.05), f(b + 0.05, spring - 0.12, 0.05), f(b + 0.05, spring + 0.04, 0.05), f(a - 0.05, spring + 0.04, 0.05), blend(col, '#ffffff', 0.4)); }
  const k = 7; for (let i = 0; i < n; i++) { const c = u0 + (i + 0.5) * w; for (let j = 0; j < k; j++) { const [a, b] = [PI * (1 - j / k), PI * (1 - (j + 1) / k)]; const [x0, y0b, x1, y1] = [c + Math.cos(a) * r, spring + Math.sin(a) * r, c + Math.cos(b) * r, spring + Math.sin(b) * r]; m.quad(f(x0, y0b, 0), f(x1, y1, 0), f(x1, top, 0), f(x0, top, 0), col); m.quad(f(x1, y1, 0), f(x0, y0b, 0), f(x0, y0b, -D), f(x1, y1, -D), dark); if (o.key) { const e = 0.13; m.fine.quad(f(x0, y0b, 0.03), f(x1, y1, 0.03), f(c + Math.cos(b) * (r + e), spring + Math.sin(b) * (r + e), 0.03), f(c + Math.cos(a) * (r + e), spring + Math.sin(a) * (r + e), 0.03), o.key); } } }
}
/** A lamp of paper or silk on a cord. */
export const lantern = (col = '#f0484e', k = 1): Mold => mold((m) => { m.fade = 0; m.box(0.02, 0.4 * k, 0.02, 0, 0.27 * k, 0, '#5a3a3a', { skip: 't' }); m.cyl(0.1 * k, 0.1 * k, 0.05 * k, 0, 0.22 * k, 0, '#e8b04a', 8); m.ball(0.26 * k, 0.22 * k, 0.26 * k, 0, 0, 0, col, 10, { kind: 'neon' }); m.cyl(0.1 * k, 0.1 * k, 0.05 * k, 0, -0.25 * k, 0, '#e8b04a', 8, { under: true }); m.box(0.04 * k, 0.24 * k, 0.04 * k, 0, -0.5 * k, 0, '#ffcf5c'); });
/** A rope of lanterns between two points. */
export function garland(m: Mold, a: P3, b: P3, n: number, sag: number, cols: readonly string[], glow: Lights | null, k = 0.7): void { const at = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]; const s = n * 2; for (let i = 0; i < s; i++) { const [p, q] = [at(i / s), at((i + 1) / s)]; m.quad(p, q, [q[0], q[1] + 0.03, q[2]], [p[0], p[1] + 0.03, p[2]], '#6b4a4a'); m.quad(q, p, [p[0], p[1] + 0.03, p[2]], [q[0], q[1] + 0.03, q[2]], '#6b4a4a'); } for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n); const c = cols[i % cols.length]!; m.stamp(lantern(c, k), p[0], p[1] - 0.45 * k, p[2]); glow?.add(p[0], p[1] - 0.45 * k, p[2] + 0.2, 1.1 * k, c); } }

// ---------- plants ----------
const blade = (m: Mold, a: number, len: number, wide: number, rise: number, fall: number, c: string, x = 0, y = 0, z = 0, n = 3): void => { const [s, k] = [Math.sin(a), Math.cos(a)]; const at = (t: number, e: number): P3 => { const r = t * len; const h = Math.sin(t * PI * 0.62) * rise - t * t * fall; const w = wide * Math.sin((0.12 + t * 0.88) * PI) * e; return [x + s * r + k * w, y + h - Math.abs(e) * 0.03, z + k * r - s * w]; }; const d = blend(c, '#2f6a5a', 0.3); for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n]; for (const e of [-1, 1]) { const l: [P3, P3, P3, P3] = e > 0 ? [at(p, 0), at(p, 1), at(q, 1), at(q, 0)] : [at(p, -1), at(p, 0), at(q, 0), at(q, -1)]; m.quad(...l, e > 0 ? c : blend(c, '#ffffff', 0.1), 'sway'); m.quad(l[3], l[2], l[1], l[0], d, 'sway'); } } };
export const plants = {
  /** A fig tree with roots that hang down like a beard. */
  banyan: (seed = 0): Mold => mold((m) => { m.fade = 0; const c = ['#3f9a63', '#57b36c', '#358a5c']; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; m.cyl(0.34, 0.16, 2.7, Math.sin(a) * 0.3, 0, Math.cos(a) * 0.24, i % 2 ? '#9a7358' : '#86624c', 5, { cap: false }); m.cyl(0.2, 0.02, 0.5, Math.sin(a) * 0.62, 0, Math.cos(a) * 0.5, '#86624c', 4); } for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed; const r = i ? 0.75 + (i % 3) * 0.62 : 0; m.ball(1.25 - (i % 3) * 0.16, 0.82, 1.1, Math.sin(a) * r * 1.35, 3.4 + (i % 4) * 0.36, Math.cos(a) * r * 0.9, c[i % 3]!, 7, { kind: 'sway', bump: 0.1, low: '#2f6f58' }); } for (let i = 0; i < 9; i++) { const a = i * 1.7 + seed; m.box(0.035, 1.1 + (i % 3) * 0.4, 0.035, Math.sin(a) * 1.4, 1.75 - (i % 3) * 0.35, Math.cos(a) * 0.9, '#a98463', { kind: 'sway', skip: 'tb' }); } }),
  /** A slim palm. */
  palm: (h = 4.6, seed = 0): Mold => mold((m) => { m.fade = 0; const n = 7; let x = 0; for (let i = 0; i < n; i++) { const r = 0.17 - i * 0.011; m.cyl(r + 0.02, r, h / n, x, i * h / n, 0, i % 2 ? '#b99a78' : '#a78866', 7, { cap: false }); x += 0.03 + i * 0.012; } m.cyl(0.12, 0.06, 0.6, x, h, 0, '#8fbf6a', 6); for (let i = 0; i < 11; i++) blade(m, i / 11 * 2 * PI + seed, 1.95, 0.24, 0.95, 1.05, i % 2 ? '#4fae6a' : '#62bf72', x, h + 0.42, 0, 4); }),
  fern: (k = 1, c = '#5fb86a'): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < 9; i++) blade(m, i / 9 * 2 * PI + (i % 2) * 0.2, 0.62 * k, 0.09 * k, 0.5 * k, 0.24 * k, i % 2 ? c : blend(c, '#2f8f6a', 0.35)); }),
  /** Broad leaves and a few bright flowers. */
  ginger: (f = '#ff5f7a', k = 1): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < 9; i++) blade(m, i * 2.4, 0.55 * k, 0.15 * k, 0.72 * k + (i % 3) * 0.12, 0.1, i % 2 ? '#3fa267' : '#59b873'); for (let i = 0; i < 4; i++) { const a = i * 2.1; const [x, z] = [Math.sin(a) * 0.22 * k, Math.cos(a) * 0.2 * k]; m.box(0.03, 0.75 * k, 0.03, x, 0, z, '#5fae6a', { skip: 't' }); m.cyl(0.03 * k, 0.11 * k, 0.16 * k, x, 0.72 * k, z, f, 6, { kind: 'sway' }); m.cyl(0.075 * k, 0.01, 0.16 * k, x, 0.84 * k, z, blend(f, '#ffffff', 0.35), 6, { kind: 'sway' }); } }),
  /** A round shrub full of flowers. */
  bloom: (f = '#e8509f', k = 1): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < 4; i++) { const a = i * 1.9; m.ball(0.42 * k, 0.36 * k, 0.4 * k, Math.sin(a) * 0.26 * k * (i ? 1 : 0), 0.36 * k + (i % 2) * 0.12, Math.cos(a) * 0.2 * k * (i ? 1 : 0), i % 2 ? '#4aa566' : '#5fb873', 6, { kind: 'sway', bump: 0.1 }); } for (let i = 0; i < 16; i++) { const t = i * 2.4; const v = 0.95 - i / 16 * 1.3; const s = Math.sqrt(Math.max(0, 1 - v * v)); m.ball(0.075 * k, 0.06 * k, 0.075 * k, Math.sin(t) * s * 0.6 * k, (0.46 + v * 0.42) * k, Math.cos(t) * s * 0.54 * k, i % 3 ? f : blend(f, '#ffffff', 0.45), 4, { kind: 'sway' }); } }),
  /** An orchid tree: a light crown with purple-pink flowers. */
  orchid: (f = '#d86fc0'): Mold => mold((m) => { m.fade = 0; m.cyl(0.13, 0.08, 1.9, 0, 0, 0, '#9a7a68', 6, { cap: false }); for (const [x, y, z, r] of [[0, 2.9, 0, 0.95], [0.7, 2.5, 0.25, 0.65], [-0.68, 2.55, 0.1, 0.68], [0.1, 2.5, 0.6, 0.6]] as const) m.ball(r, r * 0.8, r, x, y, z, r > 0.8 ? '#6fbf78' : '#59ac6b', 7, { kind: 'sway', bump: 0.1, low: '#3a8060' }); for (let i = 0; i < 26; i++) { const t = i * 2.4; const v = 1 - i / 26 * 1.5; const s = Math.sqrt(Math.max(0, 1 - v * v)); m.ball(0.11, 0.08, 0.11, Math.sin(t) * s * 1.25, 2.72 + v * 0.78, Math.cos(t) * s * 0.95, i % 3 ? f : '#ffd3ee', 4, { kind: 'sway' }); } }),
};
/** A pink dolphin of the warm bays. It looks towards +z. */
export const dolphin = (): Part[] => [S(0.2, 0.2, 0.72, 0, -0.2, 0, '#ff9fbd', 12), S(0.15, 0.15, 0.24, 0, -0.13, 0.55, '#ff9fbd', 10), S(0.05, 0.045, 0.17, 0, -0.07, 0.8, '#ffb3cb', 8), S(0.16, 0.1, 0.55, 0, -0.23, 0.06, '#ffd3e0', 10), { s: 'cone', d: [0.1, 0.26], p: [0, 0.14, -0.08], e: [-32, 0, 0], sc: [0.3, 1, 1], c: '#f0809f', n: 6 }, S(0.24, 0.035, 0.13, 0, -0.06, -0.78, '#f0809f', 8), S(0.05, 0.02, 0.14, 0.2, -0.12, 0.25, '#f0809f', 6, { mir: 'x', e: [0, 35, -25] }), S(0.02, 0.022, 0.016, 0.125, 0.02, 0.6, '#3b2350', 6, { mir: 'x' })];
