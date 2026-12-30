import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { store } from '../../store';
import { art } from '../../ui/art';
import type { Play } from '../play';
import { Build, CREAM, DARK, EDGE, GOLD, K, shelves, WALNUT, type Hall } from './hall';

/** The books that stand out on the strange shelf. One of them is a handle. */
const ODD: { pic: string; c: string; say: string[]; f?: () => void }[] = [
  { pic: 'cat', c: '#d98a3c', say: ['cat', 'question'], f: () => sfx.meow() }, { pic: 'pizza', c: '#c8445a', say: ['pizza', 'yum'], f: () => sfx.munch() }, { pic: 'umbrella', c: '#3b7562', say: ['day-rain', 'silly'], f: () => sfx.water() },
  { pic: 'moon', c: '#3f5fae', say: ['wow'] }, { pic: 't-duck', c: '#447f8e', say: ['t-duck', 't-duck', 't-duck'], f: () => [0, 0.16, 0.32].forEach((t) => tone(520, 330, 0.12, 0.07, 'sawtooth', t)) }, { pic: 'guitar', c: '#684a7a', say: ['music', 'x-lb-shh'], f: () => [330, 415, 494].forEach((h, i) => tone(h, h, 0.8, 0.05, 'triangle', i * 0.07)) },
  { pic: 'cactus', c: '#8a9a4a', say: ['ouch', 'laugh'], f: () => sfx.nope() }, { pic: 's-cake', c: '#d8919a', say: ['s-cake', 'question'], f: () => sfx.pop() },
];
/** A shelf that is a door: pull the right book and it swings open. */
export class Secret {
  private door = new THREE.Group(); private books: THREE.Mesh[] = []; private pull: number[] = ODD.map(() => 0); private goal: number[] = ODD.map(() => 0); private open = 0; private to = 0; private tries = 0; private tex: THREE.CanvasTexture[] = []; busy = false; on = false;
  constructor(private g: Play, hall: Hall) {
    const { p } = g; const [x0, x1] = [7.57, 9.13]; const m = new Build(); shelves(m, 0, x1 - x0, 0.22, 2.66, 0, 7, 2, 0.22); m.box((x1 - x0) / 2, 0, 0.11, x1 - x0, 0.22, 0.3, K.wood, DARK, ''); m.box((x1 - x0) / 2, 0, -0.03, x1 - x0, 2.72, 0.04, K.wood, WALNUT, ''); this.door.add(g.add(new THREE.Mesh(m.done(), hall.mat), this.door)); this.door.position.set(x0, 0, EDGE - 0.16); g.add(this.door);
    // Behind it: a short passage with a rug, and warm light at the end of it.
    const b = new Build(); const z = EDGE - 1.62; b.quad([x0 - 0.1, 0, z], [x1 + 0.1, 0, z], [x1 + 0.1, 2.75, z], [x0 - 0.1, 2.75, z], K.plain, '#6a4a3a'); b.quad([x0 - 0.06, 0, EDGE - 0.1], [x0 - 0.06, 0, z], [x0 - 0.06, 2.75, z], [x0 - 0.06, 2.75, EDGE - 0.1], K.wood, WALNUT, [0, 0, 1.5, 2.7]); b.quad([x1 + 0.05, 0, z], [x1 + 0.05, 0, EDGE - 0.1], [x1 + 0.05, 2.75, EDGE - 0.1], [x1 + 0.05, 2.75, z], K.wood, WALNUT, [0, 0, 1.5, 2.7]); b.quad([x0 + 0.3, 0.02, EDGE], [x1 - 0.3, 0.02, EDGE], [x1 - 0.3, 0.02, z], [x0 + 0.3, 0.02, z], K.carpet, '#38605a', [0, 0, 1, 1.5]);
    const mid = (x0 + x1) / 2; b.box(mid, 0, z + 0.05, 1.06, 2.2, 0.08, K.marble, CREAM, 'bu'); for (let i = 0; i < 14; i++) { const a = Math.PI * i / 14; const e = Math.PI * (i + 1) / 14; b.bar([mid - Math.cos(a) * 0.46, 1.7 + Math.sin(a) * 0.46, z + 0.12], [mid - Math.cos(e) * 0.46, 1.7 + Math.sin(e) * 0.46, z + 0.12], 0.05, K.gold, GOLD); } g.add(new THREE.Mesh(b.done(), hall.mat));
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d')!; const gr = q.createRadialGradient(64, 150, 8, 64, 140, 130); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, '#ffc56a'); gr.addColorStop(1, '#a8623a'); q.fillStyle = gr; q.beginPath(); q.roundRect(4, 4, 120, 252, [60, 60, 0, 0]); q.fill(); q.fillStyle = '#fffbe6'; for (let i = 0; i < 26; i++) { q.globalAlpha = 0.3 + (i % 5) * 0.15; q.beginPath(); q.arc(16 + (i * 47) % 98, 24 + (i * 71) % 216, 1 + i % 3, 0, 7); q.fill(); } const t = g.keep(new THREE.CanvasTexture(c)); const lit = g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.14), g.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true })))); lit.position.set(mid, 1.07, z + 0.1);
    ODD.forEach((o, i) => { const row = i % 2; const bk = this.spine(o.pic, o.c); bk.position.set(0.17 + (i % 4) * 0.4 + row * 0.03, 0.22 + 0.349 * (i < 4 ? 4 : 3) + 0.035 + 0.13, 0.13); this.door.add(bk); this.books.push(bk); });
    if (store.did('library-door')) this.open = this.to = 1; this.pose();
    p.each((dt) => { let live = false; this.pull.forEach((v, i) => { const n = v + (this.goal[i]! - v) * Math.min(1, dt * 9); if (Math.abs(n - v) > 1e-4) { this.pull[i] = n; const k = this.books[i]!; k.position.z = 0.13 + n * 0.2; k.rotation.x = n * 0.55; } if (this.goal[i] && n > 0.93 && ODD[i]!.pic !== 'moon') this.goal[i] = 0; }); if (this.open !== this.to) { this.open += Math.sign(this.to - this.open) * Math.min(Math.abs(this.to - this.open), dt / 2.6); live = true; } if (live) this.pose(); });
    p.leave(() => { for (const x of this.tex) x.dispose(); });
  }
  private pose(): void { const k = this.open; const e = k * k * (3 - 2 * k); this.door.rotation.y = e * 1.45; this.door.position.z = EDGE - 0.16 - Math.min(1, e * 4) * 0.02; }
  /** A big book with a picture on its back. */
  private spine(pic: string, c: string): THREE.Mesh {
    const k = document.createElement('canvas'); k.width = 80; k.height = 160; const x = k.getContext('2d')!; const t = new THREE.CanvasTexture(k); this.tex.push(t); const draw = (im?: HTMLImageElement): void => { x.fillStyle = c; x.fillRect(0, 0, 80, 160); const g = x.createLinearGradient(0, 0, 80, 0); g.addColorStop(0, 'rgba(40,15,20,.45)'); g.addColorStop(0.3, 'rgba(255,240,220,.18)'); g.addColorStop(1, 'rgba(40,15,20,.4)'); x.fillStyle = g; x.fillRect(0, 0, 80, 160); x.fillStyle = '#f0c878'; for (const y of [8, 15, 142, 149]) x.fillRect(0, y, 80, 3); x.fillStyle = '#fff3dc'; x.beginPath(); x.arc(40, 80, 34, 0, 7); x.fill(); if (im) x.drawImage(im, 14, 54, 52, 52); t.needsUpdate = true; };
    draw(); const im = new Image(); im.onload = () => draw(im); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="104" height="104">${art[pic] ?? ''}</svg>`)}`;
    const m = this.g.add(new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.27, 0.17), [0, 1, 2, 3, 4, 5].map((i) => this.g.keep(i === 4 ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshBasicMaterial({ color: i === 2 ? '#f6e6c8' : c })))), this.door); m.userData.pic = pic; return m;
  }
  /** Tapped: up close, with books to pull. When it is open already she walks through. */
  start(hud: import('./hud').Hud): void {
    const { g } = this; const { w } = g; if (this.busy || this.on) return; if (store.did('library-door')) { this.busy = true; sfx.door(); w.me.go(g.p.grid, [8.35, -4.55], () => void w.go('stacks.start')); return; }
    this.on = true; w.me.put([9.42, -4.6], 235); const up = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; g.begin({ at: new THREE.Vector3(8.4, 1.42, EDGE), tall: up() ? 3.1 : 2.1, wide: 1.6, pitch: 3, ease: 4, clear: 1.6 }); hud.open(() => this.stop(hud)); hud.say('book', 'Pull a book'); let used = false;
    w.grab = { down: () => true, drag: () => { /* only taps count */ }, up: () => { /* nothing */ }, tap: (t) => {
      if (this.busy) return true; const h = w.aim(t).intersectObjects(this.books, false)[0]; if (!h) return true; const i = this.books.indexOf(h.object as THREE.Mesh); const o = ODD[i]!; this.goal[i] = 1; sfx.pick(); used = true; hud.point(null); const at = this.books[i]!.getWorldPosition(new THREE.Vector3());
      if (o.pic !== 'moon') { this.tries++; g.later(0.25, () => o.f?.()); g.fx.burst(at, { n: 10, cols: ['#e8d9c4', '#cbb79c'], up: 0.6, out: 0.5, fall: 0.6, size: 0.06, secs: 1.2, soft: true }); w.say(at.setY(at.y + 0.28), o.say, 1.8); if (this.tries === 3) g.later(1.9, () => { if (this.on) w.say(new THREE.Vector3(9.35, 1.95, -4.35), ['d-wallart', 's-moon', 'book'], 3.4); }); return true; }
      this.busy = true; hud.close(); w.pins.root.classList.add('hush'); tone(140, 90, 0.5, 0.14, 'triangle', 0.35); g.later(0.7, () => { this.to = 1; tone(70, 60, 2.2, 0.1, 'triangle'); sfx.sparkle(); g.fx.burst([8.35, 1.6, EDGE - 0.2], { n: 40, cols: ['#ffe9a8', '#fff6d8', '#ffc56a'], up: 1.2, out: 1.1, fall: 0.2, size: 0.07, secs: 2.6 }); w.focus = { at: new THREE.Vector3(8.4, up() ? 1.8 : 1.6, EDGE), tall: up() ? 3.7 : 3, wide: 2.2, pitch: 5, ease: 2, clear: 1.8 }; });
      g.later(3.4, () => { g.fx.secret('library-door', [8.35, 1.7, EDGE + 0.3]); store.once('library-door'); }); g.later(5.6, () => { this.on = false; w.pins.root.classList.remove('hush'); g.end(); w.me.put([9.3, -4.3], 215); w.me.go(g.p.grid, [8.35, -4.55], () => void w.go('stacks.start')); }); return true;
    } };
    g.later(6, () => { if (this.on && !used) hud.point(this.books[0]!.getWorldPosition(new THREE.Vector3()), 1); });
  }
  private stop(hud: import('./hud').Hud): void { if (this.busy) return; this.on = false; hud.close(); this.g.end(); this.goal.fill(0); this.g.w.me.put([8.35, -4.5], 0); }
}
