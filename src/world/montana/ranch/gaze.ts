import * as THREE from 'three';
import { hz } from './hz';
import { sfx, tone } from '../../../audio/sfx';
import { store } from '../../../store';
import { rnd, upright, v3, type Focus, type Kit } from '../../campus/kit';
import type { Evening } from './evening';
import { FIGURES, type Figure } from './figures';
import { RUG } from './scene';

/** On her back on the blanket, looking for pictures among the stars. Every star she touches lights up and joins the others; none is wrong, and no order matters. */
const { sin, cos, min, max, PI, hypot } = Math; const UP = 15 * PI / 180; const AT = v3(RUG[0], 19, -46); const TALL = 24; const Y = v3(0, cos(UP), sin(UP));
export class Gazing {
  private root: THREE.Group | null = null; private f: Figure | null = null; private lit: boolean[] = []; private dots: THREE.Mesh[] = []; private lines: (THREE.Mesh | null)[] = []; private shape: THREE.Mesh | null = null; private seen = 0; private full = 0; private nth = 0; private sky = false; private idle = 0; private glow: THREE.Texture | null = null; private mats: THREE.Material[] = []; private star: THREE.Mesh | null = null; private fly = 0; private next = 6; private going = false; private size = 1;
  constructor(readonly k: Kit, readonly eve: Evening, readonly done: () => void) { k.p.leave(() => { this.clear(); this.glow?.dispose(); }); }
  private rug(): Focus { const u = upright(); return { at: v3(RUG[0], u ? 1.5 : 0.95, -2.8), tall: u ? 5 : 3.3, wide: u ? 2.6 : 4.2, yaw: 0, pitch: u ? 14 : 15, clear: 6, ease: 2.4, far: 1500 }; }
  private up(): Focus { return { at: AT, tall: TALL, wide: 0, yaw: 0, pitch: -15, ease: 2.2, clear: 60, far: 1500 }; }
  open(): void {
    const { k } = this; const { w } = k; if (k.act || w.busy || this.going) return; this.going = true;
    void w.blink(() => {
      this.going = false; const ok = k.open({ view: this.rug(), knobs: [{ pic: 'mr-stars', label: 'Sky', big: true, tap: () => this.look(true), gone: () => this.sky }, { pic: 'mr-next', label: 'Next', big: true, tap: () => this.fresh(), gone: () => !this.sky }, { pic: 'mr-hint', label: 'Hint', tap: () => this.hint(), gone: () => !this.sky }, { pic: 'mr-rug', label: 'Blanket', tap: () => this.look(false), gone: () => !this.sky }], pals: [[RUG[0] - 1.05, RUG[1] + 1.55, 180], [RUG[0] + 1.05, RUG[1] + 1.55, 180]], step: (dt, t) => this.step(dt, t), down: (p) => this.touch(p), drag: (p) => this.touch(p), end: () => this.end() });
      if (!ok) return; this.eve.begin(); w.me.sit([RUG[0], 0.09, RUG[1] + 0.15], -3, 'lie'); this.sky = false; this.nth = store.get().season === 'winter' ? 0 : store.get().season === 'spring' ? 2 : store.get().season === 'summer' ? 1 : 3; w.say(w.me, ['mr-stars', 'heart'], 2.4); k.g.later(2.6, () => { if (k.act && !this.sky && !this.f) this.look(true); });
    });
  }
  private look(sky: boolean): void { this.sky = sky; this.k.look(sky ? this.up() : this.rug()); if (sky) { sfx.whoosh(); if (!this.f) this.fresh(); } for (const q of this.k.guests) if (q.walking) continue; }
  private point(x: number, y: number, o = v3(0, 0, 0)): THREE.Vector3 { return o.set(AT.x + (x - 50) * this.size, AT.y, AT.z).addScaledVector(Y, (54 - y) * this.size); }
  private mat(c: string, o: number, map: THREE.Texture | null = null): THREE.MeshBasicMaterial { const m = new THREE.MeshBasicMaterial({ color: c, opacity: o, map, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }); this.mats.push(m); return m; }
  private round(): THREE.Texture { if (this.glow) return this.glow; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.16, '#fff'); g.addColorStop(0.3, 'rgba(255,240,200,.45)'); g.addColorStop(1, 'rgba(255,230,190,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (this.glow = new THREE.CanvasTexture(c)); }
  /** The whole animal in one soft blue shape. */
  private paint(f: Figure): THREE.Texture {
    const N = 320; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!; x.scale(N / 100, N / 100); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; for (const [a, b, p, q, r] of f.e as [number, number, number, number, number][]) { x.beginPath(); x.ellipse(a, b, p, q, r * PI / 180, 0, 7); x.fill(); } for (const l of f.l) { x.lineWidth = l[0]!; x.beginPath(); for (let i = 1; i < l.length; i += 2) if (i === 1) x.moveTo(l[1]!, l[2]!); else x.lineTo(l[i]!, l[i + 1]!); x.stroke(); }
    const o = document.createElement('canvas'); o.width = o.height = N; const y = o.getContext('2d')!; y.shadowColor = '#a9c8ff'; y.shadowBlur = 16; y.drawImage(c, 0, 0); y.shadowBlur = 0; y.globalCompositeOperation = 'source-atop'; const g = y.createLinearGradient(0, 0, N * 0.5, N); g.addColorStop(0, '#d9ccff'); g.addColorStop(0.5, '#86a8f5'); g.addColorStop(1, '#4a64c8'); y.fillStyle = g; y.fillRect(0, 0, N, N); const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  private clear(): void { if (this.root) { this.root.traverse((o) => { if (o instanceof THREE.Mesh) (o.geometry as THREE.BufferGeometry).dispose(); }); this.root.removeFromParent(); } (this.shape?.material as THREE.MeshBasicMaterial | undefined)?.map?.dispose(); for (const m of this.mats) m.dispose(); this.mats = []; this.root = null; this.dots = []; this.lines = []; this.shape = this.star = null; this.f = null; }
  private fresh(): void {
    this.clear(); const f = FIGURES[this.nth++ % FIGURES.length]!; this.f = f; this.lit = f.s.map(() => false); this.full = 0; this.idle = 0; this.size = (upright() ? min(0.19, TALL * innerWidth / innerHeight / 108) : 0.165); const root = new THREE.Group(); root.renderOrder = 5; this.root = root; this.k.w.scene.add(root);
    const plane = (s: number, m: THREE.Material): THREE.Mesh => { const o = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); o.rotation.x = UP; o.frustumCulled = false; root.add(o); return o; }; this.shape = plane(100 * this.size, this.mat('#ffffff', 0, this.paint(f))); this.shape.position.copy(this.point(50, 50)); this.dots = f.s.map(([x, y]) => { const o = plane(1, this.mat('#cfe0ff', 1, this.round())); o.position.copy(this.point(x, y)); return o; }); this.lines = f.j.map(() => null); this.star = plane(1, this.mat('#ffffff', 0, this.round())); this.fly = 0;
  }
  /** Which star the finger is on, generously. */
  private touch(p: Parameters<NonNullable<Kit['w']['grab']>['down']>[0]): void {
    const { f } = this; if (!f || !this.sky || this.full) return; const { w } = this.k; const c = w.stage.canvas.getBoundingClientRect(); let best = -1; let d = 44; f.s.forEach(([x, y], i) => { const q = this.point(x, y).project(w.cam); const e = hypot((q.x + 1) / 2 * c.width + c.left - p.x, (1 - q.y) / 2 * c.height + c.top - p.y); if (e < d && !this.lit[i]) { d = e; best = i; } }); if (best >= 0) this.light(best);
  }
  private hint(): void { if (!this.f || this.full) return; const i = this.lit.findIndex((q, n) => !q && (this.lit.every((o) => !o) || this.f!.j.some(([a, b]) => (a === n && this.lit[b]) || (b === n && this.lit[a])))); this.light(i < 0 ? this.lit.indexOf(false) : i); }
  private light(i: number): void {
    const { f } = this; if (!f || this.lit[i]) return; this.lit[i] = true; this.idle = 0; const n = this.lit.filter(Boolean).length; tone(hz(69 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][n - 1]!), hz(69 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][n - 1]!), 0.9, 0.09);
    f.j.forEach(([a, b], e) => { if (this.lines[e] || !this.lit[a] || !this.lit[b]) return; const P = this.point(...f.s[a]!); const Q = this.point(...f.s[b]!); const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1), this.mat('#ffe9b8', 0.75)); const l = P.distanceTo(Q); o.position.copy(P).add(Q).multiplyScalar(0.5); const D = Q.sub(P).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(D, new THREE.Vector3().crossVectors(v3(0, -sin(UP), cos(UP)), D), v3(0, -sin(UP), cos(UP)))); o.userData.l = max(0.2, l - 0.9); o.scale.x = 0.01; o.frustumCulled = false; this.root!.add(o); this.lines[e] = o; });
    if (n === f.s.length) { this.full = 0.01; this.seen++; this.k.g.later(0.45, () => { sfx.star(); sfx.sparkle(); }); this.done(); this.k.hud.count(FIGURES.map((_, q) => (q < min(FIGURES.length, this.seen) ? 1 : 0)), f.pic); for (const q of this.k.guests) this.k.w.say(q, ['wow', f.pic], 2); }
  }
  private step(dt: number, t: number): void {
    for (const q of this.k.guests) if (!q.walking && !q.sitting) { const s = q.x < RUG[0] ? -1 : 1; q.sit([RUG[0] + s * 1.02, 0.09, RUG[1] + 0.12], s * 5, 'lie'); }
    if (!this.f || !this.root) return; this.root.visible = this.sky; this.idle += dt; if (this.full) this.full = min(1, this.full + dt * 0.7); (this.shape!.material as THREE.MeshBasicMaterial).opacity = this.full * (0.5 + 0.06 * sin(t * 1.3)); const wait = this.lit.findIndex((q) => !q); this.dots.forEach((o, i) => { const on = this.lit[i]; const call = !on && i === wait && this.idle > 4 ? 0.7 * (0.5 + 0.5 * sin(t * 4)) : 0; o.scale.setScalar((on ? 2.1 : 1.35) + call + 0.18 * sin(t * 2.3 + i * 1.9)); (o.material as THREE.MeshBasicMaterial).color.set(on ? '#ffe6a6' : '#d6e4ff'); }); for (const o of this.lines) if (o) o.scale.x += (o.userData.l - o.scale.x) * (1 - Math.exp(-dt * 6));
    // A shooting star now and then.
    this.next -= dt; if (this.next < 0) { this.next = rnd(6, 11); this.fly = 0.001; this.star!.position.copy(this.point(rnd(20, 90), rnd(2, 22))); tone(1900, 700, 0.7, 0.025); } const s = this.star!; if (this.fly > 0) { this.fly += dt / 0.9; s.position.x -= dt * 9; s.position.addScaledVector(Y, -dt * 3.6); s.rotation.set(UP, 0, 0.38); s.scale.set(4.2 * sin(min(1, this.fly) * PI), 0.32, 1); (s.material as THREE.MeshBasicMaterial).opacity = sin(min(1, this.fly) * PI); if (this.fly >= 1) { this.fly = 0; (s.material as THREE.MeshBasicMaterial).opacity = 0; } }
  }
  private end(): void { this.clear(); this.sky = false; this.seen = 0; for (const q of this.k.guests) q.stand(); this.k.w.me.put([RUG[0], -0.9], 0); this.eve.end(); }
}
