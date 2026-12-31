import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { artItem, freeSlot, withPainting } from '../../../game/painting';
import { store } from '../../../store';
import { EH, EW, keepable } from '../../../view/easel';
import { toyMaterial } from '../../../view/material';
import { paintingsFrom } from '../../../view/paintings';
import { sendHome } from '../../deliver';
import type { Play } from '../../play';
import { B, C, type Hud } from '../../rides/kit';
import { soft, TOP } from './land';

/** Painting the big spring with water colors: she takes a color, touches the picture, and it runs through that part of the drawing and stops at the pencil lines. */
export const EASEL: [number, number] = [32.05, -5]; const N = 11;
export const PANS = ['#7cc7f2', '#1f5fb4', '#2fb7c4', '#58b368', '#f7cf3c', '#f3922e', '#b5502c', '#f29bb7', '#fff3df'] as const; const NAMES = ['Sky blue', 'Deep blue', 'Turquoise', 'Green', 'Yellow', 'Orange', 'Rust', 'Pink', 'Cream'];
/** Sky, mountains, woods, ground, then the rings of the spring from the outside to the middle, and the boardwalk. */
const TRUE = [0, 7, 3, 8, 6, 5, 4, 3, 2, 1, 6];
const h = (x: number, y: number): number => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; const no = (x: number, y: number): number => { const [i, j] = [Math.floor(x), Math.floor(y)]; const [f, g] = [soft(0, 1, x - i), soft(0, 1, y - j)]; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };
function part(x: number, y: number): number {
  const u = x / EW; const v = y / EH; const walk = 0.93 - 0.09 * Math.sin(u * 2.6 + 0.4); if (Math.abs(v - walk) < 0.026) return 10; const saw = 0.35 - 0.05 * Math.abs(((u * 17 + Math.sin(u * 40)) % 1 + 1) % 1 - 0.5) * 2 - 0.02 * no(u * 9, 1);
  if (v < 0.4 && v > saw) return 2; if (v < 0.4) return v > 0.27 - 0.17 * Math.max(0, 1 - Math.abs(u - 0.62) * 2.6) - 0.11 * Math.max(0, 1 - Math.abs(u - 0.18) * 3.4) - 0.03 * no(u * 12, 4) ? 1 : 0;
  const [dx, dy] = [(u - 0.5) / 0.4, (v - 0.625) / 0.165]; const a = Math.atan2(dx, dy); let r = Math.hypot(dx, dy) * (1 + 0.12 * (no(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) - 0.5)); if (r > 0.86) r -= 0.34 * Math.max(0, no((a + 4) * 4.2, 2) - 0.42) + 0.1 * no((a + 4) * 9, 6); return r < 0.34 ? 9 : r < 0.5 ? 8 : r < 0.6 ? 7 : r < 0.72 ? 6 : r < 0.9 ? 5 : r < 1.06 ? 4 : 3;
}
const W = 0.86; const H = W * EH / EW; const PENCIL = [108, 98, 118]; const PAPER = [255, 251, 242];
export class Paint {
  on = false; private id = new Uint8Array(EW * EH); private line = new Uint8Array(EW * EH); private grain = new Uint8Array(EW * EH); private c = document.createElement('canvas'); private x = this.c.getContext('2d', { willReadFrequently: true })!; private im: ImageData; private tex: THREE.CanvasTexture; private board: THREE.Mesh; private runs: { q: number; u: number; v: number; r: number; far: number; col: number[] }[] = []; private done: (number | null)[] = []; private pan = 1; private kept = false; private auto = 0; private bar = document.createElement('div'); private hush = 0; private drops = 0;
  constructor(readonly g: Play, readonly hud: Hud, host: HTMLElement, readonly start: (knobs: Parameters<Hud['show']>[0], end: () => void) => void, readonly stop: () => void) {
    paintingsFrom(() => store.get().paintings); this.c.width = EW; this.c.height = EH; for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) { const i = y * EW + x; this.id[i] = part(x, y); this.grain[i] = 255 * (0.5 * no(x / 34, y / 34) + 0.3 * no(x / 9, y / 9) + 0.2 * h(x, y)); } for (let y = 1; y < EH - 1; y++) for (let x = 1; x < EW - 1; x++) { const i = y * EW + x; const q = this.id[i]; if (q !== this.id[i + 1] || q !== this.id[i + EW]) this.line[i] = 150 + this.grain[i]! * 0.4; }
    this.im = this.x.createImageData(EW, EH); this.tex = g.keep(new THREE.CanvasTexture(this.c)); this.tex.anisotropy = 4; const [x, z] = EASEL; g.make([B(0.06, 1.35, 0.06, -0.49, 0, 0, '#a8754a', { mir: 'x' }), B(0.06, 1.25, 0.06, 0, 0, -0.3, '#7a563f', { e: [12, 0, 0] }), B(1.04, 0.06, 0.18, 0, 0.62, 0.06, '#d9ae7c'), B(W + 0.08, H + 0.08, 0.04, 0, 0.68, 0, '#d9ae7c', { r: 0.01 }), B(0.5, 0.04, 0.09, -0.2, 0.68, 0.1, '#5a4a52'), ...PANS.slice(0, 7).map((q, i) => C(0.025, 0.015, -0.4 + i * 0.066, 0.715, 0.1, q, 8)), C(0.05, 0.1, 0.36, 0.68, 0.1, '#cfeaf5', 10), C(0.01, 0.26, 0.35, 0.7, 0.1, '#c98a4c', 5, { e: [0, 0, -14] })]).position.set(x, TOP, z);
    this.board = g.add(new THREE.Mesh(new THREE.PlaneGeometry(W, H), g.keep(toyMaterial({ map: this.tex })))); this.board.position.set(x, TOP + 0.72 + H / 2, z + 0.028); this.fresh(true);
    this.bar.className = 'gy-pans'; this.bar.hidden = true; PANS.forEach((q, i) => { const b = document.createElement('button'); b.style.setProperty('--c', q); b.setAttribute('aria-label', NAMES[i]!); b.onclick = () => { this.pan = i; sfx.pick(); this.mark(); }; this.bar.append(b); }); host.append(this.bar); g.p.leave(() => this.bar.remove());
  }
  private mark(): void { [...this.bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === this.pan))); }
  private put(i: number, col: number[] | null, wet: number): void { const d = this.im.data; const g = this.grain[i]! / 255; const l = this.line[i]! / 255 * 0.55; for (let k = 0; k < 3; k++) { let v = PAPER[k]! - (1 - g) * 7; if (col) { const s = Math.min(1, wet * (0.72 + g * 0.42)); v = v * (1 - s) + col[k]! * (0.94 + 0.12 * g) * s; } d[i * 4 + k] = v * (1 - l) + PENCIL[k]! * l; } d[i * 4 + 3] = 255; }
  private fresh(full = false): void { this.runs = []; this.done = Array.from({ length: N }, () => null); this.kept = false; this.auto = 0; const cols = PANS.map((q) => { const c = new THREE.Color(q).getHex(THREE.SRGBColorSpace); return [c >> 16, c >> 8 & 255, c & 255]; }); for (let i = 0; i < EW * EH; i++) this.put(i, full ? cols[TRUE[this.id[i]!]!]! : null, 0.92); this.x.putImageData(this.im, 0, 0); this.tex.needsUpdate = true; }
  /** The color runs from where she touched the paper to the next pencil line. */
  private drop(u: number, v: number, pan = this.pan): void {
    const x = Math.min(EW - 1, Math.max(0, Math.round(u))); const y = Math.min(EH - 1, Math.max(0, Math.round(v))); const q = this.id[y * EW + x]!; if (this.kept || this.done[q] === pan && this.runs.some((r) => r.q === q)) return; this.done[q] = pan; const hex = new THREE.Color(PANS[pan]!).getHex(THREE.SRGBColorSpace); let far = 0; for (const [a, b] of [[0, 0], [EW, 0], [0, EH], [EW, EH]] as const) far = Math.max(far, Math.hypot(a - x, b - y)); this.runs = this.runs.filter((r) => r.q !== q); this.runs.push({ q, u: x, v: y, r: 0, far, col: [hex >> 16, hex >> 8 & 255, hex & 255] }); sfx.drop(); const f = [523, 587, 659, 784, 880][this.drops++ % 5]!; tone(f, f * 1.01, 0.5, 0.04, 'sine', 0.05);
  }
  private get left(): number { return this.done.filter((q) => q === null).length; }
  open(tall: boolean): void {
    const { w } = this.g; const [x, z] = EASEL; this.on = true; this.fresh(); this.pan = 1; this.mark(); this.bar.hidden = false; sfx.pop(); w.me.put([x + (tall ? 0.86 : 0.98), z + 0.28], -16); w.focus = { at: new THREE.Vector3(x + (tall ? 0.24 : 0.3), TOP + (tall ? 0.86 : 0.82), z), tall: tall ? 3.7 : 2.5, wide: 1.75, pitch: 4, ease: 5 };
    this.start([{ pic: 'mg-wand', label: 'Help me', gone: () => this.left === 0, tap: () => this.help() }, { pic: 'mg-new', label: 'New paper', gone: () => this.kept || this.left === N, tap: () => { sfx.whoosh(); this.fresh(); } }, { pic: 'home', label: 'Keep it', big: true, gone: () => this.left > 3 || this.kept, tap: () => this.keep() }], () => { this.on = false; this.bar.hidden = true; if (this.left > 3) this.fresh(true); w.me.put([x, z + 1.2]); });
    const hit = (q: Parameters<typeof w.aim>[0]): [number, number] | null => { const uv = w.aim(q).intersectObject(this.board)[0]?.uv; return uv ? [uv.x * EW, (1 - uv.y) * EH] : null; }; w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: (q) => { const a = hit(q); if (a) this.drop(...a); return true; } };
  }
  /** The next empty part gets the color it has out there. */
  private help(): void { const q = this.done.indexOf(null); if (q < 0) return; const l: number[] = []; for (let i = 0; i < EW * EH; i += 7) if (this.id[i] === q) l.push(i); const i = l[Math.floor(l.length / 2)] ?? 0; this.pan = TRUE[q]!; this.mark(); this.drop(i % EW, Math.floor(i / EW)); }
  private keep(): void { if (this.kept) return; for (const r of this.runs) r.r = r.far; this.flow(1); const slot = freeSlot(store.get().paintings); if (slot < 0) { this.g.w.sheet('mt-geyser', { over: (n: number) => this.save(n) }); return; } this.save(slot); }
  private save(slot: number): void {
    const { w, fx } = this.g; const pic = keepable(this.c); if (!pic || this.kept) { sfx.nope(); return; } this.kept = true; store.set({ paintings: withPainting(store.get().paintings, slot, pic) }); if (store.once('mg:paint')) store.earn(10, 1); const item = artItem(slot); const there = Object.values(store.get().rooms).some((r) => r.items.some((i) => i.item === item || i.pack?.some((q) => q.item === item)));
    sfx.star(); fx.burst([EASEL[0], TOP + 1.6, EASEL[1] + 0.3], { n: 34, up: 2.2, out: 1.5, secs: 1.6 }); w.me.act('cheer', 1.8); if (there) w.say(w.me, ['home', 'heart'], 2.6); else void sendHome(item, 0).then((ok) => { if (w.place === this.g.p) w.say(w.me, ok ? ['home', 'heart'] : ['home', '!'], 2.6); }); this.g.later(2, () => { if (this.on) this.stop(); });
  }
  private flow(dt: number): void { let any = false; for (const s of this.runs) { const a = s.r; const b = s.r = Math.min(s.far + 40, s.r + (90 + s.r * 1.5) * dt); any = true; const e = 26; const y0 = Math.max(0, Math.floor(s.v - b)); const y1 = Math.min(EH - 1, Math.ceil(s.v + b)); const x0 = Math.max(0, Math.floor(s.u - b)); const x1 = Math.min(EW - 1, Math.ceil(s.u + b)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * EW + x; if (this.id[i] !== s.q) continue; const d = Math.hypot(x - s.u, y - s.v) + (this.grain[i]! - 128) * 0.28; if (d > b || d < a - e * 2) continue; this.put(i, s.col, 0.92 * Math.min(1, (b - d) / e)); } } this.runs = this.runs.filter((s) => s.r < s.far + 40); if (any) { this.x.putImageData(this.im, 0, 0); this.tex.needsUpdate = true; } }
  step(dt: number): void { if (!this.on) return; if (this.runs.length) { this.flow(Math.min(dt, 0.05)); if ((this.hush -= dt) < 0) { this.hush = 0.8; sfx.brush(); } if (this.g.w.me.doll.pose === 'idle') this.g.w.me.act('work', 0.7); } this.hud.meter(this.kept ? null : 1 - this.left / N); if (this.left === 0 && !this.auto) { this.auto = 1; sfx.sparkle(); this.g.fx.burst([EASEL[0], TOP + 1.6, EASEL[1] + 0.3], { n: 16, up: 1.3, out: 0.9 }); } }
}
