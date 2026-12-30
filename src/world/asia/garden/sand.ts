import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Season } from '../../../game/types';
import { store } from '../../../store';
import { paint, toyMaterial, toyTown } from '../../../view/material';
import { upright, v3, type Kit } from '../../campus/kit';
import { B, C } from '../../rides/kit';
import { FIRST, MOST, read, ROCKS, short, write, type Dot, type Rock, type Sand } from './pattern';
import { rock } from './trees';
import { SAND } from './valley';

const W = 1024; const H = Math.round(W * SAND.d / SAND.w); const PX = W / SAND.w; /** Width of the rake and its teeth. */ const WIDE = 0.4; const TEETH = 7; const Y = 0.062; const SIZE = [0.36, 0.3, 0.25, 0.2]; const HIGH = [1, 1.15, 0.8, 1];
/** The gravel she rakes: a picture on the ground that takes the lines, and stones to move. What she makes is kept. */
export class SandBed {
  private c = document.createElement('canvas'); private x = this.c.getContext('2d')!; private tex = new THREE.CanvasTexture(this.c); private s: Sand; private rocks: THREE.Mesh[] = []; private line: Dot[] | null = null; private held = -1; private lift = 0; private rake: THREE.Group; private quiet = 0; private col: [string, string, string]; private fall = new Map<THREE.Mesh, number>();
  constructor(readonly k: Kit, season: Season) {
    const { g } = k; this.c.width = W; this.c.height = H; g.keep(this.tex); this.tex.anisotropy = 4; const mat = g.keep(toyMaterial({ map: this.tex })); this.col = season === 'winter' ? ['#eceaf0', '#c9c5d3', '#ffffff'] : ['#efe5d2', '#cdbda3', '#fffaf0'];
    const geo = paint(new THREE.PlaneGeometry(SAND.w, SAND.d), '#ffffff').rotateX(-Math.PI / 2); const o = g.add(new THREE.Mesh(geo, mat)); o.position.set(SAND.x, Y, SAND.z); const saved = store.get().sand; this.s = saved ? read(saved) : { lines: FIRST.lines.map((l) => [...l]), rocks: FIRST.rocks.map((r) => ({ ...r })) }; this.stones(); this.all();
    this.rake = g.make([B(WIDE, 0.05, 0.05, 0, 0.06, 0, '#a5683f'), ...Array.from({ length: TEETH }, (_, i) => B(0.022, 0.09, 0.022, (i / (TEETH - 1) - 0.5) * WIDE * 0.94, 0, 0, '#8a5236')), C(0.02, 1.5, 0, 0.08, 0, '#c99a62', 7, { e: [-52, 0, 0] })]); this.rake.visible = false;
  }
  private toUV(q: THREE.Vector3): Dot { return [(q.x - SAND.x) / SAND.w + 0.5, (q.z - SAND.z) / SAND.d + 0.5]; }
  private stones(): void { for (const o of this.rocks) this.k.g.drop(o); this.rocks = this.s.rocks.map((r) => { const o = this.k.g.add(new THREE.Mesh(rock(r.k * 2 + 1, true).geometry(), toyTown)); o.scale.set(SIZE[r.k]!, SIZE[r.k]! * HIGH[r.k]!, SIZE[r.k]!); this.lay(o, r); return o; }); }
  private lay(o: THREE.Mesh, r: Rock): void { o.position.set(SAND.x + (r.x - 0.5) * SAND.w, Y, SAND.z + (r.y - 0.5) * SAND.d); }
  /** Lines of the teeth along points given in pixels. */
  private comb(pts: Dot[], shut = false, wide = WIDE, teeth = TEETH): void {
    const { x } = this; if (pts.length < 2) return; const n = pts.length; const nor = pts.map((_, i): Dot => { const a = pts[shut ? (i - 1 + n) % n : Math.max(0, i - 1)]!; const b = pts[shut ? (i + 1) % n : Math.min(n - 1, i + 1)]!; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const draw = (o: number, w: number, col: string, dx = 0, dy = 0): void => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => { const q = nor[i]!; const [a, b] = [p[0] + q[0] * o + dx, p[1] + q[1] * o + dy]; if (i) x.lineTo(a, b); else x.moveTo(a, b); }); if (shut) x.closePath(); x.stroke(); };
    x.lineJoin = 'round'; x.lineCap = 'butt'; draw(0, wide * PX, this.col[0]); for (let i = 0; i < teeth; i++) { const o = (i / (teeth - 1) - 0.5) * wide * PX * 0.94; draw(o, 3.4, this.col[1]); draw(o, 2, this.col[2], 1.2, 2.6); }
  }
  private round(l: Dot[]): Dot[] { const p = l.map(([a, b]): Dot => [a * W, b * H]); if (p.length < 3) return p; const v = new THREE.CatmullRomCurve3(p.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'centripetal'); return v.getPoints(p.length * 7).map((q): Dot => [q.x, q.y]); }
  private all(): void {
    const { x } = this; x.fillStyle = this.col[0]; x.fillRect(0, 0, W, H); for (let y = 5; y < H; y += WIDE * PX / TEETH) { x.fillStyle = this.col[1]; x.fillRect(0, y, W, 3); x.fillStyle = this.col[2]; x.fillRect(0, y + 3, W, 2); } for (const l of this.s.lines) this.comb(this.round(l)); this.rings(); this.speck(); this.tex.needsUpdate = true;
  }
  /** Rings run round every stone, as in a real garden. */
  private rings(): void { const { x } = this; this.s.rocks.forEach((r, i) => { if (i === this.held) return; const [a, b, k] = [r.x * W, r.y * H, SIZE[r.k]! * PX]; const n = 40; const ring = (d: number): Dot[] => Array.from({ length: n }, (_, j): Dot => { const t = j / n * 2 * Math.PI; return [a + Math.sin(t) * (k + d), b + Math.cos(t) * (k * 0.8 + d)]; }); this.comb(ring(0.17 * PX), true, 0.27, 5); x.fillStyle = '#6a5a6438'; x.beginPath(); x.ellipse(a + 5, b + 6, k * 1.08, k * 0.9, 0, 0, 7); x.fill(); }); }
  private speck(): void { const { x } = this; let s = 9; const r = (): number => { s = s * 48271 % 2147483647; return (s % 1e5) / 1e5; }; for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? '#ffffff88' : '#b5a58c55'; x.fillRect(r() * W, r() * H, 2, 2); } }
  private keep(): void { store.set({ sand: write(this.s) }); }
  private near(d: Dot): number { let k = -1; let best = 0.4; this.s.rocks.forEach((r, i) => { const l = Math.hypot((r.x - d[0]) * SAND.w, (r.y - d[1]) * SAND.d) - SIZE[r.k]! * 0.6; if (l < best) { best = l; k = i; } }); return k; }
  private clampD([a, b]: Dot): Dot { return [Math.min(1, Math.max(0, a)), Math.min(1, Math.max(0, b))]; }
  start(): void {
    const { k } = this; const { w } = k; const tall = upright(); let last: Dot | null = null;
    const opened = k.open({
      view: tall ? { at: v3(SAND.x - 0.35, 0.3, SAND.z), tall: 8.8, wide: 4.5, pitch: 58, yaw: 90, ease: 4, clear: 14 } : { at: v3(SAND.x - 0.5, 0.35, SAND.z + 0.35), tall: 5, wide: 8.6, pitch: 46, ease: 4, clear: 9 }, leave: 'Done', pals: [[-9.75, -4.7, tall ? 90 : 50], [-9.75, -7.5, tall ? 90 : 50]],
      knobs: [{ pic: 'ag-stone', label: 'Stone', gone: () => this.s.rocks.length >= ROCKS, tap: () => this.add() }, { pic: 'cu-undo', label: 'Undo', gone: () => !this.s.lines.length, tap: () => { this.s.lines.pop(); this.all(); this.keep(); sfx.undo(); } }, { pic: 'ag-smooth', label: 'Smooth', tap: () => { this.s.lines = []; this.all(); this.keep(); sfx.brush(); k.g.fx.burst([SAND.x, 0.2, SAND.z], { n: 16, up: 0.7, out: 2.4, size: 0.04, cols: ['#fff6e4', '#e0cfae'] }); } }],
      down: (p) => { const q = w.floor(p, Y); if (!q) return; const d = this.toUV(q); if (Math.abs(d[0] - 0.5) > 0.56 || Math.abs(d[1] - 0.5) > 0.6) return; const r = this.near(d); if (r >= 0) { this.held = r; this.lift = 0; sfx.pick(); this.all(); return; } last = this.clampD(d); this.line = [last]; this.rake.visible = true; this.rake.position.set(q.x, Y, q.z); },
      drag: (p) => { const q = w.floor(p, Y); if (!q) return; const d = this.clampD(this.toUV(q)); if (this.held >= 0) { const r = this.s.rocks[this.held]!; const e = 0.06; r.x = Math.min(1 - e, Math.max(e, d[0])); r.y = Math.min(0.9, Math.max(0.1, d[1])); this.lay(this.rocks[this.held]!, r); return; } if (!this.line || !last) return; const [dx, dz] = [(d[0] - last[0]) * SAND.w, (d[1] - last[1]) * SAND.d]; if (Math.hypot(dx, dz) < 0.09) return; const l = this.line; l.push(d); last = d; this.rake.position.set(SAND.x + (d[0] - 0.5) * SAND.w, Y, SAND.z + (d[1] - 0.5) * SAND.d); this.rake.rotation.y = Math.atan2(dx, dz); this.comb(l.slice(-4).map(([a, b]): Dot => [a * W, b * H])); this.rings(); this.tex.needsUpdate = true; if (this.quiet <= 0) { sfx.brush(); this.quiet = 0.3; } },
      up: () => { if (this.held >= 0) { this.held = -1; this.rocks.forEach((o, i) => this.lay(o, this.s.rocks[i]!)); this.all(); this.keep(); sfx.drop(); tone(150, 90, 0.16, 0.1); return; } const l = this.line; this.line = null; this.rake.visible = false; last = null; if (!l || l.length < 2) return; this.s.lines.push(short(l)); if (this.s.lines.length > MOST) this.s.lines.shift(); this.all(); this.keep(); if (this.s.lines.length % 4 === 0) { w.me.act('cheer', 1.2); sfx.sparkle(); } },
      step: (dt) => { this.quiet -= dt; if (this.held >= 0) { this.lift = Math.min(1, this.lift + dt * 6); this.rocks[this.held]!.position.y = Y + this.lift * 0.22; } for (const [o, y] of this.fall) { const n = y - dt * 5; if (n <= 0) { o.position.y = Y; this.fall.delete(o); sfx.drop(); tone(150, 80, 0.2, 0.12); k.g.fx.burst(o.position, { n: 12, up: 0.7, out: 0.9, size: 0.04, cols: ['#fff6e4', '#dccbaa'] }); } else { o.position.y = Y + n; this.fall.set(o, n); } } },
      end: () => { this.held = -1; this.line = null; this.rake.visible = false; this.rocks.forEach((o, i) => this.lay(o, this.s.rocks[i]!)); this.fall.clear(); this.all(); w.me.doll.give(null); w.me.doll.pose = 'idle'; w.me.put([SAND.x, -3.2], 0); },
    }); if (!opened) return; sfx.pop(); w.me.put([-9.75, SAND.z], tall ? 90 : 42); const stick = new THREE.Group(); k.g.make([C(0.018, 1.5, 0, -0.62, 0, '#c99a62', 7), B(0.36, 0.045, 0.05, 0, -0.66, 0, '#a5683f'), ...Array.from({ length: 6 }, (_, i) => B(0.02, 0.08, 0.02, (i / 5 - 0.5) * 0.33, -0.72, 0, '#8a5236'))], stick); w.me.doll.give(stick); w.me.doll.pose = 'hold';
  }
  private add(): void { const free: Dot[] = [[0.5, 0.62], [0.62, 0.3], [0.2, 0.72], [0.86, 0.68], [0.5, 0.3], [0.16, 0.24]]; const at = free.find(([a, b]) => this.s.rocks.every((r) => Math.hypot((r.x - a) * SAND.w, (r.y - b) * SAND.d) > 1)) ?? [0.5, 0.5]; const used = this.s.rocks.length; this.s.rocks.push({ x: at[0], y: at[1], k: (used + 1) % 4 }); this.stones(); this.all(); this.keep(); const o = this.rocks[used]!; o.position.y = Y + 1.4; this.fall.set(o, 1.4); sfx.whoosh(); }
}
